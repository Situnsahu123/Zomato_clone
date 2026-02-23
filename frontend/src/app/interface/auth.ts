export interface login{
    email:string,
    password:string
}

export interface LoginResponse {
  token: string;
  user: any;
}

export interface signup{
    name:string,
    email:string,
    password:string
}
