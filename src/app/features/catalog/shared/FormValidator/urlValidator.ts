import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function urlValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (!value) return null; // Don't validate empty values (use required separately)

    try {
      // This throws if the URL is invalid
      new URL(value);
      return null;
    } catch {
      return { invalidUrl: true };
    }
  };
}
