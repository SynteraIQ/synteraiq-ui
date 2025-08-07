
export interface User {
  id: string;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  display_name: string;
  status: 'active' | 'inactive' | 'suspended';
  email_verified: boolean;
}