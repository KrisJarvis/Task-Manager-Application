export function validateTaskForm(data) {
  const errors = {};
  if (!data.title?.trim()) {
    errors.title = 'Title is required';
  } else if (data.title.length > 200) {
    errors.title = 'Title must be under 200 characters';
  }
  
  if (data.description?.length > 2000) {
    errors.description = 'Description must be under 2000 characters';
  }
  
  if (data.due_date) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(data.due_date);
    if (selectedDate < today) {
      errors.due_date = 'Due date cannot be in the past';
    }
  }
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateEmail(email) {
  if (!email) return 'Email is required';
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(email)) return 'Invalid email address';
  return null;
}

export function validatePassword(password) {
  if (!password) return 'Password is required';
  if (password.length < 8) return 'Password must be at least 8 characters';
  return null;
}
