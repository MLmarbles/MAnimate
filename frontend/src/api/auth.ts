import {apiRequest} from "./client";
import type { UserCreate, UserLogin, UserResponse, TokenResponse } from "../types/auth";

export function login(user: UserLogin): Promise<TokenResponse> {
    return apiRequest<TokenResponse>("/users/login", {
        auth: false,
        method: "POST",
        json: user,
        credentials: "include"
    });
}

export function getCurrentUser(): Promise<UserResponse> {
    return apiRequest<UserResponse>("/users/me", {
        method: "GET",
        credentials: "include"
    })
}

export function signup(user: UserCreate): Promise<TokenResponse> {
    return apiRequest<TokenResponse>("/users/signup", {
        auth: false,
        method: "POST",
        json: user,
        credentials: "include"
    })
}

export function refresh(): Promise<TokenResponse> {
    return apiRequest<TokenResponse>("/users/refresh", {
        auth: false,
        method: "POST",
        credentials: "include"
    })
}

export function logout(): Promise<void> {
    return apiRequest<void>("/users/logout", {
        auth: false,
        credentials: "include",
        method: "POST"
    }, "void");
}