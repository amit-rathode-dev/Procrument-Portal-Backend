
import { ResponseModel } from '../models/response.model';
import fs from 'fs';
export class CommonHelper {
    public generatePassword(): string {
        const length = 8;
        const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        let result = "";

        for (let i = 0; i < length; i++) {
            const randomIndex = Math.floor(Math.random() * characters.length);
            result += characters.charAt(randomIndex);
        }

        return result;
    }
    public getResponse(data: any, message: string | null, error: string | null, status: number): ResponseModel {
        return {
            response: {
                data,
                message,
                error,
                status
            }
        }
    }
    public getFormattedDate(): string {
        const today = new Date();
        const day = String(today.getDate()).padStart(2, "0");
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const year = today.getFullYear();

        return `${year}-${month}-${day}`;
    }
    public getCurrentTime(): string {
        const today = new Date();
        const hours = today.getHours();
        const minutes = today.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const formattedHours = String(hours % 12 || 12).padStart(2, '0');
        const formattedMinutes = String(minutes).padStart(2, '0');

        return `${formattedHours}:${formattedMinutes} ${ampm}`;
    }

    public createDirectory(path, directoryName) {
        fs.mkdirSync(path + '/' + directoryName,{recursive:true});
        return true;
    }

    public move(sourcePath, destinationPath) {
        if (!fs.existsSync(sourcePath)) {
            return false;
        }
        fs.renameSync(sourcePath, destinationPath);
        return true;
    }

}