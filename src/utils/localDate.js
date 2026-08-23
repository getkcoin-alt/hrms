export const toLocalDateOnly = (inputValue) => {
  if (!inputValue) return null;

  const date =
    inputValue instanceof Date ? inputValue : new Date(inputValue);
  if (Number.isNaN(date.getTime())) return null;

  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
};

export const formatLocalISODate = (inputValue) => {
  const date = toLocalDateOnly(inputValue);
  if (!date) return "";
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

export const formatLocalDMYDate = (inputValue) => {
  const date = toLocalDateOnly(inputValue);
  if (!date) return "";
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

