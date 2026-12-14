// Отправляет напоминание на все подписанные устройства.
// Секреты: VAPID_PRIVATE, SUBSCRIPTIONS (JSON: один объект или массив).
import webpush from "web-push";

const now = new Date();
const msk = new Date(now.getTime() + 3 * 3600e3); // Москва UTC+3
const h = msk.getUTCHours(), dow = msk.getUTCDay(), dom = msk.getUTCDate();
const kind = process.env.KIND || (h < 14 ? "breakfast" : h < 18 ? "snack" : "dinner");

const M = {
  breakfast: {title: "Завтрак", body: "Начни с белка: овсянка с протеином или смузи. Отметь в Sportik.", url: "./#food"},
  snack: {title: "Перекус", body: "Тот самый дополнительный перекус: творог, йогурт или бутеры с форелью.", url: "./#food"},
  dinner: {title: "Ужин", body: "Мясо или рыба + гарнир. Загляни в Sportik, сколько белка осталось.", url: "./#food"}
};
const msgs = [M[kind]];
if (kind === "snack" && dow === 1) msgs.push({title: "Взвешивание", body: "На этой неделе взвесься в зале перед тренировкой и запиши в «Тело».", url: "./"});
if (kind === "breakfast" && dom === 1) msgs.push({title: "Фото прогресса", body: "Начало месяца: сделай фото при том же свете и отметь в «Тело».", url: "./"});

webpush.setVapidDetails("https://github.com/" + (process.env.GITHUB_REPOSITORY || ""), process.env.VAPID_PUBLIC || "BN_svYjPGF8wsFqMJO5G93fbBnBg3VYlRpcBN9V25688qegxlPjOGzSqmo6fL1l-W8s_kPaGdKEaeV4a-vPcvMM", process.env.VAPID_PRIVATE);
let subs = [];
try { const s = JSON.parse(process.env.SUBSCRIPTIONS || "[]"); subs = Array.isArray(s) ? s : [s]; } catch (e) { console.log("SUBSCRIPTIONS не JSON"); }
if (!subs.length) { console.log("Нет подписок, пропускаю"); process.exit(0); }

let fail = 0;
for (const sub of subs) for (const m of msgs) {
  try { await webpush.sendNotification(sub, JSON.stringify(m), {TTL: 3 * 3600}); console.log("ok:", m.title); }
  catch (e) { fail++; console.log("ошибка:", e.statusCode, e.body); }
}
if (fail) process.exitCode = 1;
