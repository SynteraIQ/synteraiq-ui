import { mutateLogin } from "./api/api";

const user = {
    login: mutateLogin,
}

export const client = {
    user,
}