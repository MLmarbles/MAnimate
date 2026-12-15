export interface UserCreate {
    username: string;
    email: string;
    password: string;
}

export interface UserLogin {
    username: string;
    password: string;
}

export interface UserResponse {
    id: number;
    username: string;
    email: string;
}

export interface TokenResponse {
    access_token: string;
    token_type: string;
}