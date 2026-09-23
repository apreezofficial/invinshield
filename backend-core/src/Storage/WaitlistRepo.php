<?php

namespace InvinShield\Storage;

use PDO;
use Exception;

class WaitlistRepo
{
    private PDO $db;

    public function __construct(string $dbPath = __DIR__ . '/../../data/invinshield.sqlite')
    {
        $dir = dirname($dbPath);
        if (!is_dir($dir)) {
            mkdir($dir, 0777, true);
        }

        $this->db = new PDO("sqlite:" . $dbPath);
        $this->db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $this->db->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

        $this->initSchema();
    }

    private function initSchema(): void
    {
        $sql = "
            CREATE TABLE IF NOT EXISTS waitlist (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                role TEXT DEFAULT 'developer',
                referral_code TEXT UNIQUE NOT NULL,
                referrer_code TEXT,
                ip_hash TEXT,
                risk_score REAL DEFAULT 0.0,
                is_verified INTEGER DEFAULT 1,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
            CREATE INDEX IF NOT EXISTS idx_waitlist_email ON waitlist(email);
            CREATE INDEX IF NOT EXISTS idx_waitlist_referral ON waitlist(referral_code);
        ";
        $this->db->exec($sql);
    }

    public function add(string $email, string $role = 'developer', ?string $referrerCode = null, float $riskScore = 0.01, ?string $ip = null): array
    {
        $email = strtolower(trim($email));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new Exception("Invalid email address format.");
        }

        // Check if already registered
        $stmt = $this->db->prepare("SELECT id, email, role, referral_code, created_at FROM waitlist WHERE email = :email");
        $stmt->execute([':email' => $email]);
        $existing = $stmt->fetch();

        if ($existing) {
            $position = $this->getPosition((int)$existing['id']);
            return [
                'status' => 'already_registered',
                'message' => "You are already on the waitlist!",
                'id' => $existing['id'],
                'email' => $existing['email'],
                'role' => $existing['role'],
                'referral_code' => $existing['referral_code'],
                'position' => $position,
                'total_count' => $this->getTotalCount()
            ];
        }

        $referralCode = 'INV-' . strtoupper(substr(bin2hex(random_bytes(4)), 0, 6));
        $ipHash = $ip ? hash('sha256', $ip . 'invin_salt') : null;

        $insert = $this->db->prepare("
            INSERT INTO waitlist (email, role, referral_code, referrer_code, ip_hash, risk_score, is_verified)
            VALUES (:email, :role, :referral_code, :referrer_code, :ip_hash, :risk_score, 1)
        ");
        $insert->execute([
            ':email' => $email,
            ':role' => $role,
            ':referral_code' => $referralCode,
            ':referrer_code' => $referrerCode,
            ':ip_hash' => $ipHash,
            ':risk_score' => $riskScore
        ]);

        $newId = (int)$this->db->lastInsertId();
        $position = $this->getPosition($newId);
        $totalCount = $this->getTotalCount();

        return [
            'status' => 'success',
            'message' => 'Successfully joined the InvinShield early access waitlist.',
            'id' => $newId,
            'email' => $email,
            'role' => $role,
            'referral_code' => $referralCode,
            'position' => $position,
            'total_count' => $totalCount
        ];
    }

    public function getPosition(int $id): int
    {
        return 1420 + $id;
    }

    public function getTotalCount(): int
    {
        $stmt = $this->db->query("SELECT COUNT(*) as count FROM waitlist");
        $row = $stmt->fetch();
        return 1420 + (int)($row['count'] ?? 0);
    }
}
