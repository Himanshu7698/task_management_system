import type { LoginFormValues, SignupFormValues, TaskFormValues } from "../types";
import HttpService from "./interceptors";

// Auth
export const LoginApi = async (values: LoginFormValues) => await HttpService.post('/login', values);
export const SignupApi = async (values: SignupFormValues) => await HttpService.post('/register', values);

// Task
export const TaskListApi = async ({ queryKey }: { queryKey: [string, number, string] }) => {
    const [, page, search] = queryKey;
    return await HttpService.get(
        `/task?limit=10&page=${page}&search=${search}`
    );
};

export const TaskCreateApi = async (body: TaskFormValues) => await HttpService.post("/task", body);
export const TaskUpdateApi = async (id: string, body: TaskFormValues) => await HttpService.put(`/task/${id}`, body);
export const TaskListByIdApi = async (id: string) => await HttpService.get(`/task/${id}`);
export const TaskDeleteApi = async (id: string) => await HttpService.delete(`/task/${id}`);
export const TaskMultipleDeleteApi = async (values: any) => await HttpService.post(`/tasks/bulk/delete`, values);
