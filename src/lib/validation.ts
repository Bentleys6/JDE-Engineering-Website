/** CV files we accept: PDF or Word, up to 5 MB (Web3Forms' attachment limit). */
export const cvTypes = [".pdf", ".doc", ".docx"];
export const cvMaxBytes = 5 * 1024 * 1024;
export function cvProblem(file: { name: string; size: number } | null): string {
  if (!file) return "Please attach your CV.";
  const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  if (!cvTypes.includes(ext)) return "Please attach a PDF or Word document.";
  if (file.size > cvMaxBytes) return "Your CV must be 5 MB or smaller.";
  return "";
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
