const isNumberInput = (target) =>
  target instanceof HTMLInputElement && target.type === "number";

const stripExponentChars = (value) => String(value ?? "").replace(/[eE]/g, "");

export const installBlockNumberInputExponent = () => {
  const onKeyDownCapture = (event) => {
    if (!isNumberInput(event.target)) return;
    if (event.key === "e" || event.key === "E") {
      event.preventDefault();
    }
  };

  const onInputCapture = (event) => {
    if (!isNumberInput(event.target)) return;
    const next = stripExponentChars(event.target.value);
    if (next !== event.target.value) {
      event.target.value = next;
    }
  };

  document.addEventListener("keydown", onKeyDownCapture, true);
  document.addEventListener("input", onInputCapture, true);

  return () => {
    document.removeEventListener("keydown", onKeyDownCapture, true);
    document.removeEventListener("input", onInputCapture, true);
  };
};

