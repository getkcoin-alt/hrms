export const isValidEmailStrict = (email) => {
  const value = String(email || "").trim();
  if (!value) return false;
  if (value.includes(" ")) return false;

  const parts = value.split("@");
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local || !domain) return false;

  if (local.startsWith(".") || local.endsWith(".")) return false;
  if (local.includes("..")) return false;
  if (domain.startsWith(".") || domain.endsWith(".")) return false;
  if (domain.includes("..")) return false;
  if (!domain.includes(".")) return false;

  const localOk = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local);
  const domainOk = /^[A-Za-z0-9.-]+$/.test(domain);
  if (!localOk || !domainOk) return false;

  const labels = domain.split(".");
  if (labels.some((l) => !l)) return false;
  const tld = labels[labels.length - 1] || "";
  if (tld.length < 2) return false;
  return true;
};

