// אוצר המילים מהספר באנגלית – לפי היחידות והחלקים (עד Unit 2 Part 3)
// w = המילה, he = התרגום, e = אימוג'י לתמונה, או draw = ציור מיוחד (צבע / מספר / צורה)
export const BOOK = [
  { unit: 'Get Ready – Meet New Friends', parts: [
    { name: 'Part 1', words: [
      { w: 'boy', he: 'יֶלֶד', e: '👦' }, { w: 'girl', he: 'יַלְדָּה', e: '👧' }, { w: 'mom', he: 'אִמָּא', e: '👩‍👧' },
      { w: 'dog', he: 'כֶּלֶב', e: '🐶' }, { w: 'cat', he: 'חָתוּל', e: '🐱' }] },
    { name: 'Part 2', words: [
      { w: 'black', he: 'שָׁחֹר', draw: { color: '#151515' } }, { w: 'white', he: 'לָבָן', draw: { color: '#ffffff' } },
      { w: 'red', he: 'אָדֹם', draw: { color: '#e53935' } }, { w: 'blue', he: 'כָּחֹל', draw: { color: '#1e88e5' } }] },
    { name: 'Part 3', words: [
      { w: 'zero', he: 'אֶפֶס', draw: { num: 0 } }, { w: 'one', he: 'אַחַת', draw: { num: 1 } }, { w: 'two', he: 'שְׁתַּיִם', draw: { num: 2 } },
      { w: 'three', he: 'שָׁלוֹשׁ', draw: { num: 3 } }, { w: 'four', he: 'אַרְבַּע', draw: { num: 4 } }, { w: 'five', he: 'חָמֵשׁ', draw: { num: 5 } },
      { w: 'six', he: 'שֵׁשׁ', draw: { num: 6 } }] },
    { name: 'Part 4', words: [
      { w: 'seven', he: 'שֶׁבַע', draw: { num: 7 } }, { w: 'eight', he: 'שְׁמוֹנֶה', draw: { num: 8 } }, { w: 'nine', he: 'תֵּשַׁע', draw: { num: 9 } },
      { w: 'ten', he: 'עֶשֶׂר', draw: { num: 10 } }, { w: 'eleven', he: 'אַחַת־עֶשְׂרֵה', draw: { num: 11 } }, { w: 'twelve', he: 'שְׁתֵּים־עֶשְׂרֵה', draw: { num: 12 } }] },
  ] },
  { unit: 'Unit 1 – At Home', parts: [
    { name: 'Part 1', words: [
      { w: 'apple', he: 'תַּפּוּחַ', e: '🍎' }, { w: 'man', he: 'אִישׁ', e: '👨' }, { w: 'woman', he: 'אִשָּׁה', e: '👩' },
      { w: 'green', he: 'יָרֹק', draw: { color: '#43a047' } }, { w: 'yellow', he: 'צָהֹב', draw: { color: '#fdd835' } }, { w: 'orange', he: 'כָּתֹם', draw: { color: '#fb8c00' } }] },
    { name: 'Part 2', words: [
      { w: 'baby', he: 'תִּינוֹק', e: '👶' }, { w: 'bag', he: 'תִּיק', e: '🎒' }, { w: 'book', he: 'סֵפֶר', e: '📕' },
      { w: 'box', he: 'קֻפְסָה', e: '📦' }, { w: 'big', he: 'גָּדוֹל', draw: { shape: 'big' } }, { w: 'small', he: 'קָטָן', draw: { shape: 'small' } }] },
    { name: 'Part 3', words: [
      { w: 'notebook', he: 'מַחְבֶּרֶת', e: '📓' }, { w: 'nose', he: 'אַף', e: '👃' }, { w: 'mouth', he: 'פֶּה', e: '👄' },
      { w: 'computer', he: 'מַחְשֵׁב', e: '💻' }, { w: 'sister', he: 'אָחוֹת', e: '👭' }, { w: 'brother', he: 'אָח', e: '👬' }] },
    { name: 'Part 4', words: [
      { w: 'dad', he: 'אַבָּא', e: '👨‍👦' }, { w: 'desk', he: 'שֻׁלְחַן כְּתִיבָה', e: '✍️' }, { w: 'duck', he: 'בַּרְוָז', e: '🦆' },
      { w: 'help', he: 'עֶזְרָה', e: '🆘' }, { w: 'sad', he: 'עָצוּב', e: '😢' }, { w: 'bad', he: 'רַע', e: '👎' }] },
    { name: 'Part 5', words: [
      { w: 'grandma', he: 'סָבְתָא', e: '👵' }, { w: 'grandpa', he: 'סַבָּא', e: '👴' }, { w: 'gift', he: 'מַתָּנָה', e: '🎁' },
      { w: 'gray', he: 'אָפֹר', draw: { color: '#9e9e9e' } }, { w: 'door', he: 'דֶּלֶת', e: '🚪' }, { w: 'house', he: 'בַּיִת', e: '🏠' }] },
  ] },
  { unit: "Unit 2 – Let's Go to School", parts: [
    { name: 'Part 1', words: [
      { w: 'elephant', he: 'פִּיל', e: '🐘' }, { w: 'egg', he: 'בֵּיצָה', e: '🥚' }, { w: 'eraser', he: 'מַחַק', e: '🧽' },
      { w: 'school', he: 'בֵּית סֵפֶר', e: '🏫' }, { w: 'pencil', he: 'עִפָּרוֹן', e: '✏️' }, { w: 'bed', he: 'מִטָּה', e: '🛏️' },
      { w: 'table', he: 'שֻׁלְחָן', e: '🍽️' }] },
    { name: 'Part 2', words: [
      { w: 'test', he: 'מִבְחָן', e: '📝' }, { w: 'teacher', he: 'מוֹרֶה', e: '🧑‍🏫' }, { w: 'pen', he: 'עֵט', e: '🖊️' },
      { w: 'pencil case', he: 'קַלְמָר', e: '👝' }, { w: 'hat', he: 'כּוֹבַע', e: '🎩' }, { w: 'add', he: 'לְהוֹסִיף', e: '➕' },
      { w: 'plus', he: 'פְּלוּס (וְעוֹד)', draw: { shape: 'plus' } }] },
    { name: 'Part 3', words: [
      { w: 'in', he: 'בְּתוֹךְ', draw: { shape: 'in' } }, { w: 'on', he: 'עַל', draw: { shape: 'on' } }, { w: 'pupil', he: 'תַּלְמִיד', e: '🧒' },
      { w: 'picture', he: 'תְּמוּנָה', e: '🖼️' }, { w: 'chair', he: 'כִּסֵּא', e: '🪑' }, { w: 'lost', he: 'אָבוּד / הָלַךְ לְאִבּוּד', e: '🗺️' },
      { w: 'ask', he: 'לִשְׁאֹל', e: '🙋' }] },
  ] },
];
// כל החלקים ברשימה אחת, עם מזהה (gr-1, u1-3 ...)
export const PARTS = BOOK.flatMap((u, ui) => u.parts.map((p, pi) => ({ id: `${ui}-${pi}`, unit: u.unit, name: p.name, words: p.words })));
