import { Injectable } from '@angular/core';
import { UserType } from '@app/features/organization/models/org-details.types';

const GLOSSARY_USER_ASSOCIATION_KEY = 'xapi_glossary_user_association';

@Injectable({
  providedIn: 'root'
})
export class GlossaryStorageService {
  setUserAssociation(userAssociation: keyof typeof UserType): void {
    try {
      sessionStorage.setItem(GLOSSARY_USER_ASSOCIATION_KEY, userAssociation);
    } catch (error) {
      console.error('Error saving glossary user association to session storage:', error);
    }
  }

  getUserAssociation(): keyof typeof UserType | null {
    try {
      const data = sessionStorage.getItem(GLOSSARY_USER_ASSOCIATION_KEY);
      return data as keyof typeof UserType | null;
    } catch (error) {
      console.error('Error reading glossary user association from session storage:', error);
      return null;
    }
  }

  clearUserAssociation(): void {
    try {
      sessionStorage.removeItem(GLOSSARY_USER_ASSOCIATION_KEY);
    } catch (error) {
      console.error('Error clearing glossary user association from session storage:', error);
    }
  }

  clearAllData(): void {
    this.clearUserAssociation();
  }
} 