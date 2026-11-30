<?php
// ==========================================
// KONFIGURASI AI CHATBOT (Anthropic Claude)
// ==========================================
// Cara paling aman: isi API key lewat environment variable ANTHROPIC_API_KEY,
// atau buat file config/ai.local.php (tidak ikut git) yang me-return array
// dengan key yang ingin ditimpa, contoh:
//
//   <?php return ['api_key' => 'sk-ant-xxxxx'];
//
// JANGAN taruh API key di file JavaScript / HTML.

$config = [
    'api_key'  => getenv('ANTHROPIC_API_KEY') ?: 'ISI_API_KEY_ANDA',
    'api_url'  => getenv('ANTHROPIC_API_URL') ?: 'https://api.anthropic.com/v1/messages',
    'model'    => getenv('ANTHROPIC_MODEL') ?: 'claude-3-5-sonnet-20241022',   // atau 'claude-3-5-haiku-20241022' / 'claude-sonnet-5-5'
    'max_tokens' => 1024,
    'max_requests_per_hour' => 40,       // batas chat AI per pembeli per jam (kontrol biaya)
];

if (is_file(__DIR__ . '/ai.local.php')) {
    $config = array_merge($config, require __DIR__ . '/ai.local.php');
}

return $config;
