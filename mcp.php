<?php
declare(strict_types=1);

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id');
header('Access-Control-Expose-Headers: MCP-Protocol-Version');
header('Vary: Accept');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    header('Allow: POST, OPTIONS');
    http_response_code(405);
    send_json([
        'jsonrpc' => '2.0',
        'error' => [
            'code' => -32000,
            'message' => 'Use POST for Streamable HTTP MCP requests.',
        ],
        'id' => null,
    ]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST, OPTIONS');
    http_response_code(405);
    exit;
}

$raw = file_get_contents('php://input');
$payload = json_decode($raw, true);

if (!is_array($payload)) {
    rpc_error(null, -32700, 'Parse error');
}

if (isset($payload[0])) {
    $responses = [];
    foreach ($payload as $message) {
        $response = handle_rpc($message);
        if ($response !== null) {
            $responses[] = $response;
        }
    }
    send_json($responses);
}

$response = handle_rpc($payload);
if ($response === null) {
    http_response_code(202);
    exit;
}
send_json($response);

function send_json($data): void
{
    $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($json === false) {
        $json = '{"jsonrpc":"2.0","error":{"code":-32603,"message":"Internal error"},"id":null}';
    }
    header('Content-Type: application/json; charset=utf-8');
    header('MCP-Protocol-Version: 2025-06-18');
    header('Content-Length: ' . strlen($json));
    echo $json;
    exit;
}

function rpc_error($id, int $code, string $message): void
{
    send_json([
        'jsonrpc' => '2.0',
        'id' => $id,
        'error' => [
            'code' => $code,
            'message' => $message,
        ],
    ]);
}

function handle_rpc($message): ?array
{
    if (!is_array($message) || ($message['jsonrpc'] ?? '') !== '2.0' || !isset($message['method'])) {
        return [
            'jsonrpc' => '2.0',
            'id' => $message['id'] ?? null,
            'error' => ['code' => -32600, 'message' => 'Invalid Request'],
        ];
    }

    $id = $message['id'] ?? null;
    $method = (string) $message['method'];
    $params = is_array($message['params'] ?? null) ? $message['params'] : [];
    $isNotification = !array_key_exists('id', $message);

    if ($isNotification) {
        return null;
    }

    switch ($method) {
        case 'initialize':
            $requested = (string) ($params['protocolVersion'] ?? '2025-06-18');
            $supported = ['2024-11-05', '2025-03-26', '2025-06-18', '2025-11-25'];
            $version = in_array($requested, $supported, true) ? $requested : '2025-06-18';
            return [
                'jsonrpc' => '2.0',
                'id' => $id,
                'result' => [
                    'protocolVersion' => $version,
                    'capabilities' => [
                        'tools' => ['listChanged' => false],
                    ],
                    'serverInfo' => [
                        'name' => 'shop.homebuchaphuket',
                        'title' => 'Home Bucha',
                        'version' => '1.0.0',
                    ],
                    'instructions' => 'Read-only facts for Home Bucha kombucha in Phuket: flavours, contact, hours, FAQ and pricing policy. Orders are confirmed by Adam on LINE, phone or email.',
                ],
            ];
        case 'ping':
            return ['jsonrpc' => '2.0', 'id' => $id, 'result' => new stdClass()];
        case 'tools/list':
            return ['jsonrpc' => '2.0', 'id' => $id, 'result' => ['tools' => tool_definitions()]];
        case 'tools/call':
            return call_tool($id, $params);
        default:
            return [
                'jsonrpc' => '2.0',
                'id' => $id,
                'error' => ['code' => -32601, 'message' => 'Method not found'],
            ];
    }
}

function tool_definitions(): array
{
    return [
        [
            'name' => 'list_flavours',
            'description' => 'List Home Bucha kombucha flavours in English and Thai. Optional query filters by name.',
            'inputSchema' => [
                'type' => 'object',
                'properties' => [
                    'query' => [
                        'type' => 'string',
                        'description' => 'Optional English or Thai flavour name fragment.',
                    ],
                ],
            ],
        ],
        [
            'name' => 'get_contact',
            'description' => 'Return phone, email, LINE, Instagram, market location and typical Sunday hours.',
            'inputSchema' => ['type' => 'object', 'properties' => new stdClass()],
        ],
        [
            'name' => 'get_pricing',
            'description' => 'Return bottle size, currency and how Home Bucha confirms prices. No fixed public bottle price is published.',
            'inputSchema' => ['type' => 'object', 'properties' => new stdClass()],
        ],
        [
            'name' => 'get_faq',
            'description' => 'Return the Home Bucha FAQ about kombucha, storage, sediment, sparkle and bottling care.',
            'inputSchema' => ['type' => 'object', 'properties' => new stdClass()],
        ],
    ];
}

function call_tool($id, array $params): array
{
    $name = (string) ($params['name'] ?? '');
    $arguments = is_array($params['arguments'] ?? null) ? $params['arguments'] : [];
    $tools = array_column(tool_definitions(), 'name');

    if ($name === '' || !in_array($name, $tools, true)) {
        return [
            'jsonrpc' => '2.0',
            'id' => $id,
            'error' => ['code' => -32602, 'message' => 'Unknown tool'],
        ];
    }

    switch ($name) {
        case 'list_flavours':
            $text = list_flavours_text((string) ($arguments['query'] ?? ''));
            break;
        case 'get_contact':
            $text = contact_text();
            break;
        case 'get_pricing':
            $text = pricing_text();
            break;
        case 'get_faq':
            $text = faq_text();
            break;
        default:
            $text = '';
    }

    return [
        'jsonrpc' => '2.0',
        'id' => $id,
        'result' => [
            'content' => [['type' => 'text', 'text' => $text]],
            'isError' => false,
        ],
    ];
}

function flavours(): array
{
    return [
        ['Original', 'ดั้งเดิม'],
        ['Hibiscus', 'กระเจี๊ยบแดง'],
        ['Passion Fruit', 'เสาวรส'],
        ['Lemon Mint', 'เลมอนมินต์'],
        ['Black Goji Berry', 'เก๋ากี้ดำ'],
        ['Ginger', 'ขิง'],
        ['Lemongrass', 'ตะไคร้'],
        ['White Turmeric', 'ขมิ้นขาว'],
        ['Pandan', 'ใบเตย'],
        ['Butterfly Pea', 'อัญชัน'],
        ['Chamomile', 'คาโมมายล์'],
        ['Rose & Beetroot', 'กุหลาบบีทรูท'],
        ['Lavender', 'ลาเวนเดอร์'],
        ['Chrysanthemum', 'เก๊กฮวย'],
        ['Tom Yum Inspired', 'ต้มยำ'],
    ];
}

function list_flavours_text(string $query): string
{
    $query = trim($query);
    $lines = [];
    foreach (flavours() as $item) {
        $thaiMatch = function_exists('mb_strpos') ? mb_strpos($item[1], $query) !== false : strpos($item[1], $query) !== false;
        if ($query !== '' && stripos($item[0], $query) === false && !$thaiMatch) {
            continue;
        }
        $lines[] = $item[0] . ' · ' . $item[1];
    }
    if (!$lines) {
        return 'No Home Bucha flavour matched that search.';
    }
    return "Home Bucha flavours, 190 ml bottles, keep refrigerated. Stock changes by batch:\n- " . implode("\n- ", $lines);
}

function contact_text(): string
{
    return implode("\n", [
        'Home Bucha, brewed by Adam in Wichit, Phuket, Thailand.',
        'Phone: 088-392-2276 (+66883922276)',
        'Email: homebucha.phuket@gmail.com',
        'LINE: https://lin.ee/Ny1SDnQ',
        'Instagram: @homebucha.phuket https://www.instagram.com/homebucha.phuket/',
        'Market: Phuket Old Town Sunday Night Market Walking Street',
        'Hours: Sunday, typically 16:00-22:00; confirm on the day.',
        'Contact page: https://homebuchaphuket.shop/contact/',
    ]);
}

function pricing_text(): string
{
    return implode("\n", [
        'Home Bucha bottles are 190 ml and should be kept refrigerated.',
        'This website does not publish a fixed bottle price.',
        'Price, availability, pickup and delivery are confirmed when Adam replies.',
        'Sales in Phuket are in Thai baht (THB).',
        'Cafe and restaurant wholesale is quoted on request.',
        'Pricing page: https://homebuchaphuket.shop/pricing/',
    ]);
}

function faq_text(): string
{
    return implode("\n\n", [
        "What is kombucha?\nKombucha is fermented tea with a tangy taste and a gentle fizz. Home Bucha’s base is made with water, tea, sugar and kombucha culture. Ingredients vary by flavour.",
        "How do I store and serve it?\nKeep it refrigerated and enjoy it chilled. Avoid shaking the bottle vigorously, open it slowly and check the best-before date on the label.",
        "Why is there sediment in my bottle?\nA little sediment can form naturally during fermentation.",
        "What makes Home Bucha sparkling?\nThe gentle fizz comes from fermentation. Bottles are kept chilled so the sparkle stays lively.",
        "How clean is the bottling?\nBottles are sterilised, tools stay clean, and each batch is bottled with care before chilling.",
    ]);
}
