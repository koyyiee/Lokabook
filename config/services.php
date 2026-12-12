<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'traveloka' => [
        'base_url' => env('TRAVELOKA_BASE_URL', 'https://api.staging-travelokapartnersnetwork.com/v2'),
        'auth_url' => env('TRAVELOKA_AUTH_URL', 'https://auth-api.afc.staging-traveloka.com'),
        'client_id' => env('TRAVELOKA_CLIENT_ID', 'dummy_traveloka_client_id'),
        'client_secret' => env('TRAVELOKA_CLIENT_SECRET', 'dummy_traveloka_client_secret'),
        'mode' => env('TRAVELOKA_MODE', 'staging'),
    ],

    'cravepay' => [
        'base_url' => env('CRAVEPAY_BASE_URL', 'https://craveservices.my.id/api/v2'),
        'secret_key' => env('CRAVEPAY_SECRET_KEY', 'pgk_pub_1KY6B-OeFyU9yP9zHwKwXA'),
        'client_key' => env('CRAVEPAY_CLIENT_KEY', 'pgk_JDWFuVVUnfsO6InQxQXKhs-V-R8-GmYB2Mf54V7w88c'),
        'webhook_secret' => env('CRAVEPAY_WEBHOOK_SECRET', 'whsec_test_lokabook_secret'),
    ],

    'midtrans' => [
        'server_key' => env('MIDTRANS_SERVER_KEY', 'SB-Mid-server-YOUR_SERVER_KEY_HERE'),
        'client_key' => env('MIDTRANS_CLIENT_KEY', 'SB-Mid-client-YOUR_CLIENT_KEY_HERE'),
        'is_production' => (bool) env('MIDTRANS_IS_PRODUCTION', false),
    ],

    'gemini' => [
        'api_key' => env('GEMINI_API_KEY'),
        'model' => env('GEMINI_MODEL', 'gemini-3.5-flash-lite'),
    ],

];
