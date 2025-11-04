type SuccessResponse = {
    statusCode: number;
    message: string;
};

export const UserSuccessMessages: { [key: string]: SuccessResponse | ((...args: any[]) => SuccessResponse) } = {

    USERS_LISTED: {
        message: 'Listado de usuarios obtenido correctamente.',
        statusCode: 200,
    },

    ROLE_UPDATED: (email: string, role: string): SuccessResponse => ({
        message: `Rol del usuario ${email} actualizado a ${role}.`,
        statusCode: 200,
    }),
};