export const appendToFormData = (
  formData: FormData,
  data: Record<string, any>,
  defaults?: Record<string, any>
): FormData => {
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      if (Array.isArray(value)) {
        value.forEach((item) => formData.append(key, item));
      } else {
        formData.append(key, value);
      }
    } else if (defaults?.[key] !== undefined) {
      formData.append(key, defaults[key]);
    }
  });
  
  return formData;
};