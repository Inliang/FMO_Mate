/*
 * FMO_Mate 零依赖回归测试
 * ------------------------------------------------------------
 * 只依赖 Node 内置能力，不装任何包。运行：node test.js
 * 覆盖从 app.js 抽取到 core.js 的纯函数（这些正是 CHANGELOG 里反复出 bug 的地方）。
 */
var C = require('./core.js');

var pass = 0, fail = 0;

function show(actual) {
  try { return JSON.stringify(actual); } catch (e) { return String(actual); }
}

function eq(actual, expected, name) {
  var a = show(actual), e = show(expected);
  if (a === e) { pass++; console.log('  \u2713 ' + name); }
  else { fail++; console.log('  \u2717 ' + name + '  expected ' + e + ' got ' + a); }
}

function ok(cond, name) { eq(!!cond, true, name); }

console.log('\n[matchResponse]');
// 1. 严格匹配：type 相同 + 去掉 Response 后缀后的 subType 相同
ok(C.matchResponse(
  { type: 'user', subType: 'getInfoResponse', code: 0 },
  { type: 'user', subType: 'getInfo' }),
  'user.getInfo 严格匹配');

// 2. station 别名：响应 getListResponse -> 请求 getListRange
ok(C.matchResponse(
  { type: 'station', subType: 'getListResponse' },
  { type: 'station', subType: 'getListRange' }),
  'station getListResponse -> getListRange 别名');

// 3. V2 兜底：event:"ok" 且带 data
ok(C.matchResponse(
  { type: 'config', subType: 'getCordinate', event: 'ok', data: {} },
  { type: 'config', subType: 'getCordinate' }),
  'event:ok + data 兜底匹配');

// 4. 通用 Response 后缀剥离
ok(C.matchResponse(
  { type: 'qso', subType: 'getTodayCountResponse' },
  { type: 'qso', subType: 'getTodayCount' }),
  '通用 Response 后缀剥离');

// 5. 不匹配：type 错误
eq(C.matchResponse(
  { type: 'qso', subType: 'getListResponse' },
  { type: 'station', subType: 'getListRange' }),
  false, 'type 错误时不匹配');

// 6. event:ok 但 subType 不匹配且无 data -> 不应误匹配
eq(C.matchResponse(
  { type: 'config', subType: 'other', event: 'ok' },
  { type: 'config', subType: 'getCordinate' }),
  false, 'event:ok 且无 data 且 subType 不匹配 -> 不误匹配');

// 7. 空消息安全
eq(C.matchResponse(null, { type: 'x', subType: 'y' }), false, 'null 消息安全');

console.log('\n[latLonToGrid]');
eq(C.latLonToGrid(0, 0), 'JJ00aa', '(0,0) -> JJ00aa');
eq(C.latLonToGrid(39.9042, 116.4074).slice(0, 4), 'OM89', '北京 场+方格 = OM89');
eq(C.latLonToGrid(-33.8688, 151.2093).slice(0, 4), 'QF56', '悉尼 场+方格 = QF56');

console.log('\n[gridToLatLon 往返]');
['JJ00aa', 'OM89ev', 'PM01rf', 'FN31pr', 'EM73ct', 'QF56aa'].forEach(function (g) {
  var ll = C.gridToLatLon(g);
  eq(C.latLonToGrid(ll.lat, ll.lon), g, '往返 ' + g);
});

console.log('\n[dbg 调试开关]');
var logged = false;
var origLog = console.log;
console.log = function () { logged = true; };

C.dbg('[FMO-DEBUG]', '默认不应打印');
eq(logged, false, 'DEBUG 关闭时静默');

C.setDebug(true);
C.dbg('[FMO-DEBUG]', 'hello');
console.log = origLog;
eq(logged, true, 'DEBUG 开启时打印');

console.log('\n[音色 EQ 三档]');
// 直接读 app.js 源码做断言：常量被改会被抓到，且不需要 DOM / AudioContext
var appSrc = require('fs').readFileSync(__dirname + '/app.js', 'utf8');
function blockOf(startToken) {
  var s = appSrc.indexOf(startToken);
  if (s < 0) return '';
  var b = appSrc.indexOf('{', s);
  var e = b >= 0 ? appSrc.indexOf('  },', b) : -1;
  return (e > b) ? appSrc.slice(b + 1, e) : '';
}
function countOf(str, sub) {
  var n = 0, i = 0;
  while ((i = str.indexOf(sub, i)) >= 0) { n++; i += sub.length; }
  return n;
}
var eqBlock = blockOf('EQ_PRESETS:');
var eqFields = ['hpfFreq', 'hpfQ', 'presFreq', 'presQ', 'presGain', 'airFreq', 'airGain'];
var eqExpect = {
  clear: [150, 0.707, 2200, 1.0, 4, 3000, 3],
  soft: [120, 0.707, 2200, 0.8, 2, 3000, 1],
  flat: [10, 0.707, 2200, 1.0, 0, 3000, 0]
};
Object.keys(eqExpect).forEach(function (tone) {
  var i = eqBlock.indexOf(tone + ':');
  var brace = i < 0 ? -1 : eqBlock.indexOf('{', i);
  var line = brace < 0 ? '' : eqBlock.slice(brace, eqBlock.indexOf('}', brace));
  eqFields.forEach(function (field, idx) {
    var fk = field + ':';
    var fi = line.indexOf(fk);
    eq(fi < 0 ? NaN : parseFloat(line.slice(fi + fk.length)), eqExpect[tone][idx], 'EQ ' + tone + '.' + field);
  });
});

var ci = appSrc.indexOf('cycleTone() {');
var oi = ci >= 0 ? appSrc.indexOf('const order = [', ci) : -1;
var order = [];
if (oi >= 0) {
  var seg = appSrc.slice(oi, appSrc.indexOf('];', oi));
  var qre = /'[^']+'/g, qm;
  while ((qm = qre.exec(seg)) !== null) order.push(qm[0].slice(1, -1));
}
eq(order.join(','), 'clear,soft,flat', '循环顺序 clear→soft→flat→clear');

var labelsBlock = blockOf('_updateToneBtn() {');
function toneLabel(tone) {
  var i = labelsBlock.indexOf(tone + ':');
  var brace = i < 0 ? -1 : labelsBlock.indexOf('{', i);
  if (brace < 0) return { text: '', next: '' };
  var seg = labelsBlock.slice(brace, labelsBlock.indexOf('}', brace));
  var a = seg.indexOf("'"), b = seg.indexOf("'", a + 1);
  var c = seg.indexOf("'", b + 1), d = seg.indexOf("'", c + 1);
  return { text: a < 0 ? '' : seg.slice(a + 1, b), next: c < 0 ? '' : seg.slice(c + 1, d) };
}
[['clear', '清晰', '柔和'], ['soft', '柔和', '原声'], ['flat', '原声', '清晰']].forEach(function (r) {
  eq(toneLabel(r[0]).text, r[1], '按钮 ' + r[0] + ' 文案=' + r[1]);
  eq(toneLabel(r[0]).next, r[2], '按钮 ' + r[0] + ' next=' + r[2]);
});
ok(order.length === 3 && toneLabel(order[0]).next === toneLabel(order[1]).text && toneLabel(order[1]).next === toneLabel(order[2]).text && toneLabel(order[2]).next === toneLabel(order[0]).text, '按钮 next 映射与循环顺序一致');

var loadBody = blockOf('_loadTone() {');
function loadToneResult(value, throwOnGet) {
  if (!loadBody) return 'NO_METHOD';
  var body = loadBody.split('this._tone').join('self._tone');
  var ls = { getItem: function () { if (throwOnGet) throw new Error('denied'); return value; } };
  return new Function('localStorage', 'var self={};' + body + ';return self._tone;')(ls);
}
eq(loadToneResult('clear', false), 'clear', 'fmo-tone=clear 加载 clear');
eq(loadToneResult('soft', false), 'soft', 'fmo-tone=soft 加载 soft');
eq(loadToneResult('flat', false), 'flat', 'fmo-tone=flat 加载 flat');
eq(loadToneResult('bogus', false), 'clear', '非法值回落 clear');
eq(loadToneResult(null, false), 'clear', '无记录(null)回落 clear');
eq(loadToneResult('soft', true), 'clear', 'localStorage 抛异常回落 clear');

var initBody = blockOf('init() {');
ok(initBody.indexOf('this._loadTone();') >= 0 && initBody.indexOf('this._updateToneBtn();') > initBody.indexOf('this._loadTone();'), 'init() 中 _loadTone 先于 _updateToneBtn（首屏档位正确）');
eq(countOf(appSrc, "localStorage.getItem('fmo-tone')"), 1, 'fmo-tone 读取逻辑只在 _loadTone 一处');
eq(countOf(appSrc, 'this._loadTone();'), 2, 'init 与 initAudioCtx 各调用一次 _loadTone');

console.log('\n[parseLonLat]');
eq(C.parseLonLat('121.477072,31.234663'), { lat: 31.234663, lon: 121.477072 }, '正常 lon,lat');
eq(C.parseLonLat(' 121.5 , 31.2 '), { lat: 31.2, lon: 121.5 }, '容忍空格');
eq(C.parseLonLat('121.5'), null, '缺字段 -> null');
eq(C.parseLonLat('abc,31.2'), null, '经度 NaN -> null');
eq(C.parseLonLat('121.5,abc'), null, '纬度 NaN -> null');
eq(C.parseLonLat('Infinity,31.2'), null, 'Infinity -> null');
eq(C.parseLonLat(123), null, '非字符串 -> null');

console.log('\n[nextGeoPrimary]');
eq(C.nextGeoPrimary('amap'), 'district', 'amap -> district');
eq(C.nextGeoPrimary('district'), 'amap', 'district -> amap');
eq(C.nextGeoPrimary('nominatim'), 'amap', '非 amap 一律 -> amap');

console.log('\n[pickDistrictPoint]');
var dd = [
  { name: '昆明市', center: '102.832891,24.880095', level: 2, districts: [
    { name: '五华区', center: '102.701035,25.045627', level: 3, districts: [
      { name: '昆明五华区街道', center: '102.710123,25.050123', level: 4 }
    ] }
  ] }
];
eq(C.pickDistrictPoint(dd, '昆明五华区街道'), { lat: 25.050123, lon: 102.710123, name: '昆明五华区街道' }, '精确匹配子级胜出');
eq(C.pickDistrictPoint([{ name: '昆明市', center: '102.832891,24.880095', level: 2 }], '昆明'), { lat: 24.880095, lon: 102.832891, name: '昆明市' }, '仅 city 时取 city');
eq(C.pickDistrictPoint([
  { name: '昆明市', center: '102.8,24.8', level: 2 },
  { name: '昆明五华区', center: '102.7,25.0', level: 3 }
], '昆明'), { lat: 25, lon: 102.7, name: '昆明五华区' }, '包含匹配取 level 最深');
eq(C.pickDistrictPoint([{ name: '北京市', center: '116.4074,39.9042', level: 2 }], '不存在'), { lat: 39.9042, lon: 116.4074, name: '北京市' }, '无匹配回落 data[0]');
eq(C.pickDistrictPoint([], '昆明'), null, 'data 空 -> null');
eq(C.pickDistrictPoint(null, '昆明'), null, 'data 非数组 -> null');
eq(C.pickDistrictPoint([
  { name: '昆明市', center: 'bad,coords', level: 2 },
  { name: '五华区', center: '102.7,25.0', level: 3 }
], '昆明'), { lat: 25, lon: 102.7, name: '五华区' }, 'center 非法跳过找下一个');

console.log('\n[地址查网格双源编排 - 源码断言]');
['_geocodeViaAmap(q) {', '_geocodeViaDistrict(q) {', '_geocodeViaNominatim(q) {'].forEach(function (sig) {
  eq(countOf(appSrc, sig), 1, sig + ' 仅定义一次');
});
var gc = appSrc.indexOf('async geocodeAddress(addr) {');
var ol = appSrc.indexOf('const order = [', gc);
var orderSeg = ol >= 0 ? appSrc.slice(ol, appSrc.indexOf('];', ol) + 2) : '';
ok(orderSeg.indexOf('primary') >= 0 && orderSeg.indexOf('FMOCore.nextGeoPrimary(primary)') >= 0 && orderSeg.indexOf("'nominatim'") >= 0, 'order 含 主源/备源/Nominatim 三源');
var flipAt = appSrc.indexOf('this._geoPrefer = FMOCore.nextGeoPrimary(primary)', gc);
var emptyAt = appSrc.indexOf("if (!q) throw new Error('请输入地址')", gc);
ok(emptyAt >= 0 && flipAt > emptyAt, '游标翻转在空地址校验之后');
ok(appSrc.indexOf("source: 'District'") >= 0, "District 产出 source:'District'");
eq(countOf(appSrc, '31c90fa3cd1443a6de1e29976df39ba8'), 1, 'appkey 明文仅常量定义一处');
ok(appSrc.indexOf("console.warn('[FMO] Amap geo failed") < 0, '旧 console.warn 已改为 dbg');
ok(appSrc.indexOf("const url = 'https://api.gmya.net/Api/Weather?appkey=' + this._GMYA_APPKEY") >= 0, '天气 URL 改用 appkey 常量');

console.log('\n========================================');
console.log(pass + ' passed, ' + fail + ' failed');
console.log('========================================\n');
process.exit(fail ? 1 : 0);
