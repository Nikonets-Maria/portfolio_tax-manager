// src/services/appwrite.js
import { Client, Account, Databases, ID, Query } from 'appwrite';

const client = new Client();

client
  .setEndpoint(import.meta.env.VITE_APPWRITE_ENDPOINT)
  .setProject(import.meta.env.VITE_APPWRITE_PROJECT_ID);

export const account = new Account(client);
export const databases = new Databases(client);
export { ID, Query };

export const DATABASE_ID = '69971da20006b1b3abde';

export const COLLECTIONS = {
  PROFILES: 'profiles',
  PROJECTS: 'projects',
  TASKS: 'tasks',
  SKILLS: 'skills'
};