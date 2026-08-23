import { format } from "date-fns";
import { toDate } from "./dateFormat";

const looksLikeDateKey = (key) =>
  typeof key === "string" &&
  /(date|dob|from|to|joining|birth|start|end|effective)/i.test(key);

const isFormData = (value) =>
  typeof FormData !== "undefined" && value instanceof FormData;

const isPlainObject = (value) =>
  value !== null &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  !isFormData(value) &&
  !(value instanceof Date);

const toDayDate = (value) => {
  if (value instanceof Date) return value;
  if (value && typeof value === "object" && typeof value.toDate === "function") {
    try {
      const d = value.toDate();
      if (d instanceof Date) return d;
    } catch {
      // ignore
    }
  }
  return null;
};

const formatDMY = (date) => format(date, "dd/MM/yyyy");

export const transformDatesToDMY = (input) => {
  const seen = new WeakSet();

  const walk = (value, keyHint) => {
    const asDate = toDayDate(value);
    if (asDate) {
      const parsed = toDate(asDate);
      return parsed ? formatDMY(parsed) : value;
    }

    if (typeof value === "string" && looksLikeDateKey(keyHint)) {
      const parsed = toDate(value);
      if (parsed) return formatDMY(parsed);
      return value;
    }

    if (Array.isArray(value)) {
      return value.map((v) => walk(v, keyHint));
    }

    if (isPlainObject(value)) {
      if (seen.has(value)) return value;
      seen.add(value);

      const next = {};
      Object.entries(value).forEach(([k, v]) => {
        next[k] = walk(v, k);
      });
      return next;
    }

    return value;
  };

  return walk(input, "");
};

