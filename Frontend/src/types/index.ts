// Global-loader
export interface GlobalLoaderType {
    show: boolean;
    setShow: (v: boolean) => void;
}

export interface useGlobalLoaderType {
    isLoading: boolean;
    setIsLoading: (v: boolean) => void;
}

// Auth
export interface LoginFormValues {
    email: string;
    password: string
}

export interface LoginResponse {
    message: string;
    token: string;
    user: {
        _id: string;
        email: string;
        username: string;
        role: string;
        createdAt: string;
        updatedAt: string;
        __v: number;
    };
}

export interface LoginError {
    message: string;
}

export interface SignupFormValues {
    username: string,
    email: string,
    password: string,
    confirmPassword: string,
}

export interface SignupResponse {
    message: string;
    token?: string;
}

export interface SignupError {
    message: string;
}

// Task
// Task
export interface TaskFormValues {
    title: string;
    description: string;
    status: string;
    priority: string;
    dueTime: string;
}