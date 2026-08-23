const normalize = (value) => String(value ?? "").trim().toLowerCase();

export const isActiveStatus = (value) => {
  if (value === true || value === 1) return true;
  if (value === false || value === 0) return false;
  return ["active", "enabled", "1", "true", "yes"].includes(normalize(value));
};

export const isInactiveStatus = (value) => {
  if (value === false || value === 0) return true;
  if (value === true || value === 1) return false;
  return ["inactive", "disabled", "0", "false", "no"].includes(
    normalize(value),
  );
};

const firstDefined = (obj, keys = []) => {
  for (const key of keys) {
    if (obj?.[key] !== undefined && obj?.[key] !== null) return obj[key];
  }
  return undefined;
};

export const getStatusValue = (obj, statusKeys = ["status"]) =>
  firstDefined(obj, statusKeys);

export const isEntityInactive = (
  obj,
  statusKeys = ["isActive", "status", "active", "employeeStatus"],
) => {
  const value = getStatusValue(obj, statusKeys);
  if (value === undefined || value === null || value === "") return false;
  return isInactiveStatus(value);
};

export const filterActiveItems = (items = [], statusKeys = ["status"]) =>
  (Array.isArray(items) ? items : []).filter((item) =>
    isActiveStatus(getStatusValue(item, statusKeys)),
  );

export const filterActiveDepartments = (departments = []) =>
  filterActiveItems(departments, ["status", "isActive"]);

export const filterActiveEmployees = (employees = []) =>
  filterActiveItems(employees, ["status", "employeeStatus", "isActive"]);

export const filterActiveDesignations = (designations = []) =>
  filterActiveItems(designations, ["status", "isActive"]);

export const uniqueByKeys = (items = [], keys = []) => {
  if (!Array.isArray(items) || items.length === 0) return [];

  const seen = new Set();
  return items.filter((item, index) => {
    const values = (keys.length > 0 ? keys : ["id"])
      .map((key) => item?.[key])
      .filter((value) => value !== undefined && value !== null && value !== "");

    const signature =
      values.length > 0
        ? values.map((value) => normalize(value)).join("|")
        : `__index__${index}`;

    if (seen.has(signature)) return false;
    seen.add(signature);
    return true;
  });
};

export const buildActivationPayload = (nextStatus) => {
  const isActive = isActiveStatus(nextStatus);
  return {
    status: isActive ? "Active" : "Inactive",
    inactivate: !isActive,
  };
};
