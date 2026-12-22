export function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}

export function validatePassword(password) {
  if (!password || password.length < 6) {
    return "Password must be at least 6 characters long.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one uppercase letter (A-Z).";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must contain at least one lowercase letter (a-z).";
  }
  return "";
}

export function validatePhone(phone) {
  const value = String(phone || "").replace(/[\s-]/g, "");
  if (!value) return "Phone number is required.";
  if (!/^\+?\d{10,15}$/.test(value)) {
    return "Enter a valid phone number (10 to 15 digits).";
  }
  return "";
}

export function validatePositiveNumber(value, label, { integer = false } = {}) {
  const number = Number(value);
  if (value === "" || value === null || value === undefined || !Number.isFinite(number)) {
    return `${label} must be a positive number.`;
  }
  if (number <= 0) return `${label} must be a positive number.`;
  if (integer && !Number.isInteger(number)) {
    return `${label} must be a whole number.`;
  }
  return "";
}

export function validateFutureDate(value, label = "Harvest date") {
  if (!value) return `${label} is required.`;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return `${label} must be a valid date.`;
  if (parsed <= new Date()) return `${label} must be in the future.`;
  return "";
}

export function validateRegistrationForm({
  name,
  email,
  password,
  phone,
  district,
  role,
  farmName,
} = {}) {
  const errors = {};
  if (!isNonEmptyString(name)) errors.name = "Full name is required.";
  if (!isNonEmptyString(email)) {
    errors.email = "Email address is required.";
  } else if (!isValidEmail(email)) {
    errors.email = "Enter a valid email address.";
  }

  const passwordError = validatePassword(password);
  if (passwordError) errors.password = passwordError;

  if (!isNonEmptyString(phone)) errors.phone = "Phone number is required.";
  if (!isNonEmptyString(district)) errors.district = "Please select your district.";
  if (role === "operator" && !isNonEmptyString(farmName)) {
    errors.farmName = "Farm or group name is required for operators.";
  }
  return errors;
}

export function validateOrderForm({
  quantityKg,
  minOrderKg = 1,
  availableKg = 0,
  phone,
  district,
  address,
} = {}) {
  const errors = {};
  const qty = Number(quantityKg);
  const minimum = Number(minOrderKg) || 1;
  const available = Number(availableKg) || 0;

  if (
    quantityKg === "" ||
    quantityKg === null ||
    quantityKg === undefined ||
    !Number.isInteger(qty) ||
    qty <= 0
  ) {
    errors.quantityKg = "Quantity must be a whole number of kg.";
  } else if (qty < minimum) {
    errors.quantityKg = `Minimum order for this batch is ${minimum} kg.`;
  } else if (qty > available) {
    errors.quantityKg = `Only ${available} kg is available in this batch.`;
  }

  if (!isNonEmptyString(phone)) errors.phone = "Please enter your phone number.";
  if (!isNonEmptyString(district)) {
    errors.district = "Please select your delivery district.";
  }
  if (!isNonEmptyString(address)) {
    errors.address = "Please enter your delivery address.";
  }
  return errors;
}

export function validateBatchForm(form = {}) {
  const errors = {};
  if (!isNonEmptyString(form.cropId)) errors.cropId = "Please choose a crop.";
  if (!isNonEmptyString(form.title)) errors.title = "Title is required.";
  if (!isNonEmptyString(form.description)) {
    errors.description = "Description is required.";
  }
  if (!isNonEmptyString(form.district)) {
    errors.district = "Please choose a district.";
  }

  const dateError = validateFutureDate(form.harvestDate);
  if (dateError) errors.harvestDate = dateError;

  const numericFields = [
    ["totalKg", "Total kg"],
    ["pricePerKg", "Price per kg"],
    ["minOrderKg", "Minimum order kg"],
    ["deliveryCharge", "Delivery charge"],
  ];
  for (const [key, label] of numericFields) {
    const error = validatePositiveNumber(form[key], label);
    if (error) errors[key] = error;
  }

  if (
    !errors.totalKg &&
    !errors.minOrderKg &&
    Number(form.minOrderKg) > Number(form.totalKg)
  ) {
    errors.minOrderKg = "Minimum order cannot exceed total kg.";
  }
  return errors;
}

export function validateCropForm(form = {}) {
  const errors = {};
  if (!isNonEmptyString(form.name)) errors.name = "Crop name is required.";
  if (!isNonEmptyString(form.category)) errors.category = "Category is required.";
  return errors;
}

export function validateProfileForm(form = {}, { isOperator = false } = {}) {
  const errors = {};
  if (!isNonEmptyString(form.name)) errors.name = "Name is required.";
  if (isOperator && !isNonEmptyString(form.farmName)) {
    errors.farmName = "Farm or group name is required for operators.";
  }
  return errors;
}
