// import { Sequelize } from 'sequelize';
import { Request, Response, EmailSender, Supplier } from '../shared/shared.module';


export class MassCommuncationController {
    private emailHelper: EmailSender;
    constructor() {
        this.emailHelper = new EmailSender();
    }
    public sendMassMail = async (req: Request, res: Response) => {
        try {
            const incomingData = req.body;
            const mailtext = incomingData.mailContent;
            const vendorname = incomingData.vendorname;

            const test = await Supplier.findOne({ where: { vendorname }, attributes: ['emailid'], raw: true });
            const emailAddress = test.emailid; // Extracting email address from the test object

            console.log(test, "test is coming ");

            this.emailHelper.sendCustomEmail('Sample Mail', emailAddress, 'Supplier Project', mailtext); // Passing email address instead of the whole test object
            res.json({
                messsage: 'Done'
            });
        } catch (error) {
            console.log(error);
        }
    }

}