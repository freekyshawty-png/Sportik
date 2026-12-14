// Отправляет напоминание на все подписанные устройства.
// Секрет PUSH: код из приложения {pub, priv, sub} (или массив таких для нескольких устройств).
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

let cfg = [];
try { const s = JSON.parse(process.env.PUSH || "[]"); cfg = Array.isArray(s) ? s : [s]; } catch (e) { console.log("PUSH не JSON"); }
if (!cfg.length) { console.log("Нет секрета PUSH, пропускаю"); process.exit(0); }

let fail = 0;
for (const c of cfg) {
  webpush.setVapidDetails("https://github.com/" + (process.env.GITHUB_REPOSITORY || ""), c.pub, c.priv);
  for (const m of msgs) {
    try { await webpush.sendNotification(c.sub, JSON.stringify(m), {TTL: 3 * 3600}); console.log("ok:", m.title); }
    catch (e) { fail++; console.log("ошибка:", e.statusCode); }
  }
}
if (fail) process.exitCode = 1;
