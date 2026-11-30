<?php
// ==========================================
// KONFIGURASI AI CHATBOT (Ryzumi AI / Anthropic Claude)
// ==========================================

$config = [
    'api_key'  => getenv('ANTHROPIC_API_KEY') ?: 'sk-qwen-ba5aa410b6245b070316bb3d9458b9973328a5302f404ecd',
    'api_url'  => getenv('ANTHROPIC_API_URL') ?: 'https://router.ryzumi.net/v1/messages',
    'model'    => getenv('ANTHROPIC_MODEL') ?: 'deepseek-v4-flash',
    'max_tokens' => 1024,
    'max_requests_per_hour' => 40,       // batas chat AI per pembeli per jam (kontrol biaya)
];

if (is_file(__DIR__ . '/ai.local.php')) {
    $config = array_merge($config, require __DIR__ . '/ai.local.php');
}

return $config;
