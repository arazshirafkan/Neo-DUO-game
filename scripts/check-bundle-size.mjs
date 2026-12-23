import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";

const root = "dist/assets";
const budgets = {
  largestJavaScript: 512 * 1024,
  totalJavaScript: 4 * 1024 * 1024,
  totalCss: 512 * 1024,
};

async function collect(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const result = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) result.push(...await collect(path));
    else if (entry.isFile()) result.push(path);
  }
  return result;
}

const files = await collect(root);
const javascript = await Promise.all(files.filter((file) => file.endsWith(".js")).map(async (file) => ({ file, bytes: (await stat(file)).size })));
const css = await Promise.all(files.filter((file) => file.endsWith(".css")).map(async (file) => ({ file, bytes: (await stat(file)).size })));

if (javascript.length === 0) throw new Error("Production build did not emit JavaScript assets.");
const largestJavaScript = Math.max(...javascript.map((file) => file.bytes));
const totalJavaScript = javascript.reduce((sum, file) => sum + file.bytes, 0);
const totalCss = css.reduce((sum, file) => sum + file.bytes, 0);
const format = (bytes) => `${(bytes / 1024).toFixed(1)} KiB`;

console.log(`Bundle budget: largest JS ${format(largestJavaScript)} / ${format(budgets.largestJavaScript)}; total JS ${format(totalJavaScript)} / ${format(budgets.totalJavaScript)}; CSS ${format(totalCss)} / ${format(budgets.totalCss)}.`);

const failures = [];
if (largestJavaScript > budgets.largestJavaScript) failures.push("Largest JavaScript chunk exceeds 512 KiB.");
if (totalJavaScript > budgets.totalJavaScript) failures.push("Total JavaScript assets exceed 4 MiB.");
if (totalCss > budgets.totalCss) failures.push("Total CSS assets exceed 512 KiB.");
if (failures.length) throw new Error(failures.join(" "));
