<?php
declare(strict_types=1);

function respond(array $payload, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

header('Cache-Control: no-store');

$documentRoot = rtrim((string) ($_SERVER['DOCUMENT_ROOT'] ?? dirname(__DIR__)), '/');
$configPath = getenv('SITE_CONFIG_PATH')
    ?: dirname($documentRoot) . '/private/config.php';
if (is_file($configPath)) {
    require_once $configPath;
}

$dbHost = defined('DB_HOST') ? DB_HOST : getenv('MYSQL_HOST');
$dbPort = defined('DB_PORT') ? DB_PORT : (getenv('MYSQL_PORT') ?: '3306');
$dbName = defined('DB_NAME') ? DB_NAME : getenv('MYSQL_DATABASE');
$dbUser = defined('DB_USER') ? DB_USER : getenv('MYSQL_USER');
$dbPassword = defined('DB_PASSWORD') ? DB_PASSWORD : getenv('MYSQL_PASSWORD');
if (!$dbHost || !$dbName || !$dbUser || $dbPassword === false || $dbPassword === null) {
    respond(['error' => 'Database configuration is missing.'], 500);
}

try {
    $pdo = new PDO(
        "mysql:host={$dbHost};port={$dbPort};dbname={$dbName};charset=utf8mb4",
        $dbUser,
        $dbPassword,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ],
    );
} catch (Throwable $error) {
    error_log('Chauffeur site database connection failed: ' . $error->getMessage());
    respond(['error' => 'The website database is unavailable.'], 503);
}

$defaultContentPath = dirname(__DIR__) . '/default-content.json';
$defaultContent = json_decode(
    (string) @file_get_contents($defaultContentPath),
    true,
);
if (!is_array($defaultContent)) {
    error_log('Chauffeur site default-content.json is missing or invalid.');
    respond(['error' => 'Website content could not be initialized.'], 500);
}

$insertContent = $pdo->prepare(
    'INSERT IGNORE INTO site_content (id, content) VALUES (1, ?)',
);
$insertContent->execute([
    json_encode($defaultContent, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
]);
$adminExists = $pdo->query(
    'SELECT id FROM site_admin WHERE id = 1 LIMIT 1',
)->fetch();
if (!$adminExists) {
    $insertAdmin = $pdo->prepare(
        'INSERT INTO site_admin (id, password_hash, password_change_required) VALUES (1, ?, 1)',
    );
    $insertAdmin->execute([password_hash('admin123', PASSWORD_DEFAULT)]);
}

$secureCookie = isset($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off';
session_name('chauffeur_admin');
session_set_cookie_params([
    'lifetime' => 8 * 60 * 60,
    'path' => '/',
    'secure' => $secureCookie,
    'httponly' => true,
    'samesite' => 'Strict',
]);
session_start();

$method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));
$requestPath = parse_url((string) ($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH) ?: '/';
$apiPath = preg_replace('#^/api/?#', '/', $requestPath) ?: '/';
$rawBody = file_get_contents('php://input');
if ($rawBody !== false && strlen($rawBody) > 1_048_576) {
    respond(['error' => 'Request is too large.'], 413);
}
$body = json_decode((string) $rawBody, true);
$body = is_array($body) ? $body : [];

function content_bundle(PDO $pdo): array
{
    $row = $pdo->query('SELECT content FROM site_content WHERE id = 1 LIMIT 1')->fetch();
    $value = $row ? json_decode((string) $row['content'], true) : null;
    if (!is_array($value)) {
        throw new RuntimeException('Stored site content is invalid.');
    }
    return $value;
}

function require_admin(): void
{
    if (($_SESSION['admin_authenticated'] ?? false) !== true) {
        respond(['error' => 'Sign-in required.'], 401);
    }
}

function valid_content_bundle(array $bundle): bool
{
    $locales = ['sk', 'en', 'de', 'uk'];
    $strings = [
        'brandName', 'location', 'topServiceLabel', 'topAvailability',
        'navAbout', 'navServices', 'navGallery', 'navContact', 'navCall',
        'heroEyebrow', 'heroTitle', 'heroText', 'heroImage', 'primaryCta',
        'secondaryCta', 'heroCaption', 'aboutTitle', 'aboutText',
        'aboutSectionLabel', 'aboutEyebrow', 'aboutSignature',
        'benefitsTitle', 'benefitsSectionLabel', 'benefitFooter',
        'servicesTitle', 'servicesSectionLabel', 'servicesIntro',
        'galleryTitle', 'gallerySectionLabel', 'galleryIntro',
        'closingQuote', 'closingQuoteEmphasis', 'contactTitle', 'contactText',
        'faqSectionLabel', 'contactSectionLabel', 'contactAreaLabel', 'mapLink',
        'phone', 'email', 'serviceArea', 'faqTitle', 'footerNote',
        'footerBrand', 'adminLinkLabel', 'seoTitle', 'seoDescription',
        'seoKeywords', 'ogImage', 'facebookUrl', 'instagramUrl',
    ];
    foreach ($locales as $locale) {
        if (!isset($bundle[$locale]) || !is_array($bundle[$locale])) return false;
        foreach ($strings as $field) {
            if (!array_key_exists($field, $bundle[$locale]) ||
                !is_string($bundle[$locale][$field])) return false;
        }
        foreach (['heroTrust', 'benefits', 'promiseItems', 'services', 'galleryCaptions', 'galleryImages', 'faqs'] as $field) {
            if (!isset($bundle[$locale][$field]) || !is_array($bundle[$locale][$field])) return false;
        }
        foreach (['heroTrust', 'galleryCaptions'] as $field) {
            foreach ($bundle[$locale][$field] as $item) {
                if (!is_string($item)) return false;
            }
        }
        foreach (['benefits' => ['title', 'description'], 'promiseItems' => ['title', 'description'], 'services' => ['title', 'description'], 'faqs' => ['question', 'answer']] as $field => $keys) {
            foreach ($bundle[$locale][$field] as $item) {
                if (!is_array($item)) return false;
                foreach ($keys as $key) {
                    if (!isset($item[$key]) || !is_string($item[$key])) return false;
                }
            }
        }
        foreach ($bundle[$locale]['galleryImages'] as $image) {
            if (!is_string($image)) return false;
        }
    }
    return true;
}

if ($method === 'GET' && $apiPath === '/healthz') {
    respond(['status' => 'ok']);
}

if ($method === 'GET' && preg_match('#^/content/(sk|en|de|uk)$#', $apiPath, $match)) {
    $bundle = content_bundle($pdo);
    respond($bundle[$match[1]] ?? [], 200);
}

if ($method === 'GET' && $apiPath === '/admin/session') {
    $row = $pdo->query(
        'SELECT password_change_required FROM site_admin WHERE id = 1 LIMIT 1',
    )->fetch();
    $authenticated = ($_SESSION['admin_authenticated'] ?? false) === true;
    respond([
        'authenticated' => $authenticated,
        'passwordChangeRequired' => $authenticated && $row
            ? (bool) $row['password_change_required']
            : false,
    ]);
}

if ($method === 'POST' && $apiPath === '/admin/login') {
    $attempts = $_SESSION['login_attempts'] ?? ['count' => 0, 'resetAt' => time() + 900];
    if (($attempts['resetAt'] ?? 0) > time() && ($attempts['count'] ?? 0) >= 8) {
        respond(['error' => 'Too many attempts. Try again later.'], 429);
    }
    $row = $pdo->query(
        'SELECT password_hash, password_change_required FROM site_admin WHERE id = 1 LIMIT 1',
    )->fetch();
    if (!isset($body['password']) || !is_string($body['password']) ||
        !$row || !password_verify($body['password'], (string) $row['password_hash'])) {
        $_SESSION['login_attempts'] = [
            'count' => (($attempts['resetAt'] ?? 0) > time() ? ($attempts['count'] ?? 0) + 1 : 1),
            'resetAt' => (($attempts['resetAt'] ?? 0) > time() ? $attempts['resetAt'] : time() + 900),
        ];
        respond(['error' => 'Incorrect password.'], 401);
    }
    session_regenerate_id(true);
    unset($_SESSION['login_attempts']);
    $_SESSION['admin_authenticated'] = true;
    respond([
        'authenticated' => true,
        'passwordChangeRequired' => (bool) $row['password_change_required'],
    ]);
}

if ($method === 'POST' && $apiPath === '/admin/logout') {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', [
            'expires' => time() - 3600,
            'path' => $params['path'],
            'domain' => $params['domain'],
            'secure' => $params['secure'],
            'httponly' => $params['httponly'],
            'samesite' => 'Strict',
        ]);
    }
    session_destroy();
    respond(['authenticated' => false, 'passwordChangeRequired' => false]);
}

if ($method === 'GET' && $apiPath === '/admin/content') {
    require_admin();
    respond(content_bundle($pdo));
}

if ($method === 'PUT' && $apiPath === '/admin/content') {
    require_admin();
    $admin = $pdo->query(
        'SELECT password_change_required FROM site_admin WHERE id = 1 LIMIT 1',
    )->fetch();
    if ($admin && (bool) $admin['password_change_required']) {
        respond(['error' => 'Change the temporary password first.'], 403);
    }
    if (!valid_content_bundle($body)) {
        respond(['error' => 'Website content is incomplete or invalid.'], 400);
    }
    $save = $pdo->prepare(
        'UPDATE site_content SET content = ? WHERE id = 1',
    );
    $save->execute([
        json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
    ]);
    respond($body);
}

if ($method === 'POST' && $apiPath === '/admin/password') {
    require_admin();
    $current = $body['currentPassword'] ?? null;
    $next = $body['newPassword'] ?? null;
    $row = $pdo->query(
        'SELECT password_hash FROM site_admin WHERE id = 1 LIMIT 1',
    )->fetch();
    if (!is_string($current) || !is_string($next) || strlen($next) < 8 ||
        !$row || !password_verify($current, (string) $row['password_hash'])) {
        respond(['error' => 'Check your current password and use at least 8 characters.'], 400);
    }
    $update = $pdo->prepare(
        'UPDATE site_admin SET password_hash = ?, password_change_required = 0 WHERE id = 1',
    );
    $update->execute([password_hash($next, PASSWORD_DEFAULT)]);
    respond(['success' => true]);
}

respond(['error' => 'Not found.'], 404);
