export interface ResponseModel {
    response: {
        data: any,
        error: string | null,
        message: string | null,
        status: number,
    }
}