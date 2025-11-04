export const ErrorMessages = {
    CUSTOMER_ALREADY_EXISTS: (email: string) => `El cliente con el email ${email} ya existe.`,
    INTERNAL_SERVER_ERROR: 'Ocurrió un error interno del servidor. Por favor, inténtelo de nuevo más tarde.',
    VALIDATION_ERROR: 'Error de validación: Datos de entrada incorrectos.',
    CUSTOMER_NOT_FOUND: (id: string) => `No se encontró el cliente con ID: ${id}.`,
    INVALID_CREDIT_AMOUNT: 'El monto del crédito a ingresar debe de ser mayor a cero.',
    AUTH_CONFIG_ERROR: 'Error de configuración del servidor.',
}