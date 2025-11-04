
import { Request, Response, CommonHelper, EmailSender, StatusCodes, Auth, User } from '../shared/shared.module';

export class UserController {
    private commonHelper: CommonHelper;
    private emailHelper: EmailSender;
    constructor() {
        this.commonHelper = new CommonHelper();
        this.emailHelper = new EmailSender();
    }
    public addUser = async (req: Request, res: Response) => {
        try {
            const incomingData = req.body;
            const { firstName, lastName, designation, department, emailId, contact  } = incomingData;
            const isAvailable = await User.count({ where: { emailId } });
            if (isAvailable) {
                return res.status(StatusCodes.CONFLICT).json(this.commonHelper.getResponse(null, 'USER IS AVAILABLE', null, StatusCodes.CONFLICT))
            }
            const creationResult = await User.create({ firstName, lastName, designation, department, emailId, contact });
            const password = this.commonHelper.generatePassword();
            await Auth.create({ username: emailId, password, accountId: creationResult.id, accountType: 2 });
            this.emailHelper.sendEmail(firstName, emailId, 'Login Credentials', './public/templates/user-credentials.template.html', { firstName, username: emailId, password });
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'USER CREATED', null, StatusCodes.SUCCESS))

        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }
}