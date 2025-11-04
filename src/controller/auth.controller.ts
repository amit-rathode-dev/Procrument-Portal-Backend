
import { Request, Response, CommonHelper, StatusCodes, Auth, Supplier, User, EmailSender } from '../shared/shared.module';
// import bcrypt from 'bcrypt';
export class AuthController {
    private commonHelper: CommonHelper;
    private emailHelper: EmailSender;
    constructor() {
        this.commonHelper = new CommonHelper();
        this.emailHelper = new EmailSender()
    }

    public authenticate = async (req: Request, res: Response) => {
        try {
            const credentials = req.body;
            const { username, password } = credentials;
            let userDetails = null;
            const authDetails = await Auth.findOne({ where: { username, password }, raw: true });
            console.log('---->here user details',authDetails);
            if (authDetails) {
                if (authDetails.accountType === '3') {
                    userDetails = await Supplier.findOne({ where: { id: authDetails.accountId }, raw: true });
                    userDetails = { ...userDetails, userType: '3' };
                // } else if (authDetails.accountType === '4') {
                //     userDetails = await Supplier.findOne({ where: { id: authDetails.accountId }, raw: true });
                //     userDetails = { ...userDetails, userType: 'super-admin-supplier' };
                } else if (authDetails.accountType === '1') {
                    userDetails = await User.findOne({ where: { id: authDetails.accountId }, raw: true });
                    userDetails = { ...userDetails, userType: '1' };
                } else if (authDetails.accountType === '2') {
                    userDetails = await User.findOne({ where: { id: authDetails.accountId }, raw: true });
                    userDetails = { ...userDetails, userType: '2' };
                }


                return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(userDetails, 'AUTHENTICATED', null, StatusCodes.SUCCESS))
            } else {
                return res.status(StatusCodes.UNAUTHORISED).json(this.commonHelper.getResponse(null, 'UNAUTHENTICATED', null, StatusCodes.UNAUTHORISED))
            }
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }




    // public authenticate = async (req: Request, res: Response) => {
    //     try {
    //         const { username, password } = req.body;


    //         const authDetails = await Auth.findOne({ where: { username }, raw: true });

    //         console.log('User from DB:', authDetails);

    //         // 2️⃣ If user not found
    //         if (!authDetails) {
    //             return res
    //                 .status(StatusCodes.UNAUTHORISED)
    //                 .json(this.commonHelper.getResponse(null, 'UNAUTHENTICATED', null, StatusCodes.UNAUTHORISED));
    //         }

    //         // 3️⃣ Compare plaintext password with hashed one
    //         console.log('Incoming password:', password);
    //         console.log('Stored hash:', authDetails.password);
    //         const isPasswordValid = await bcrypt.compare(password, authDetails.password);
    //         console.log('Password valid:', isPasswordValid);
    //         if (!isPasswordValid) {
    //             return res
    //                 .status(StatusCodes.UNAUTHORISED)
    //                 .json(this.commonHelper.getResponse(null, 'UNAUTHENTICATED', null, StatusCodes.UNAUTHORISED));
    //         }

    //         // 4️⃣ Fetch user details based on accountType
    //         let userDetails = null;
    //         if (authDetails.accountType === '3') {
    //             userDetails = await Supplier.findOne({ where: { id: authDetails.accountId }, raw: true });
    //             userDetails = { ...userDetails, userType: '3' };
    //         } else if (authDetails.accountType === '1') {
    //             userDetails = await User.findOne({ where: { id: authDetails.accountId }, raw: true });
    //             userDetails = { ...userDetails, userType: '1' };
    //         } else if (authDetails.accountType === '2') {
    //             userDetails = await User.findOne({ where: { id: authDetails.accountId }, raw: true });
    //             userDetails = { ...userDetails, userType: '2' };
    //         }

    //         return res
    //             .status(StatusCodes.SUCCESS)
    //             .json(this.commonHelper.getResponse(userDetails, 'AUTHENTICATED', null, StatusCodes.SUCCESS));
    //     } catch (error) {
    //         return res
    //             .status(StatusCodes.SERVERERROR)
    //             .json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR));
    //     }
    // };


    // public resetpassword=async(req: Request, res: Response)=> {

    //     try {
    //         const credentials = req.body;
    //     const { username} = credentials;
    //     // const userType = req.body.userType;

    //     const userDetails = await Auth.findOne({ where: { username }, raw: true });

    //     console.log('userDeails',userDetails);
    //     const userName =  userDetails.username
    //     const oldPassword = userDetails.password

    //     await this.emailHelper.sendEmail(userName, userName , 'Forgot Password', './public/templates/forgot-vendor.template.html', {userName, oldPassword });
    //      return res.json({
    //     message:'Old password sent to email'
    // })

    //     } catch (error) {
    //      console.log(error);

    //     }


    //     // const existingVendor = await .findOne({ where: { owneremail: vendorEmail } });




    //    }


    public resetpassword = async (req: Request, res: Response) => {
        try {
            const credentials = req.body;
            const { username } = credentials;

            const userDetails = await Auth.findOne({ where: { username }, raw: true });

            if (!userDetails) {
                return res.status(404).json({
                    message: 'User not found'
                });
            }

            console.log('userDetails', userDetails);
            const userName = userDetails.username;
            const oldPassword = userDetails.password;

            await this.emailHelper.sendEmail(userName, userName, 'Forgot Password', './public/templates/forgot-vendor.template.html', { userName, oldPassword });
            return res.json({
                message: 'Old password sent to email'
            });

        } catch (error) {
            console.log(error);
            return res.status(500).json({
                message: 'Internal server error'
            });
        }
    }


}



//    public InviteVendor = async (req: Request, res: Response) => {
//     try {
//         const incomingData = req.body;
//         const userType = req.body.userType;
//         console.log(userType,"user type is coming ");



//         const date = new Date();
//         const {
//             vendorName,
//             vendorEmail,
//         } = incomingData;
//         if (incomingData) {


//             const existingVendor = await Supplier.findOne({ where: { owneremail: vendorEmail } });

//             if (existingVendor) {
//                 return res.status(StatusCodes.CONFLICT).json(this.commonHelper.getResponse(null, 'Vendor email already exists', null, StatusCodes.CONFLICT));
//             }


//             const supplierDetails = await Supplier.create({
//                 status: 'Inviting',
//                 vendorName,
//                 comment: "NA",
//                 owneremail: vendorEmail,
//                 addedby:userType,
//                 createdAt: date,
//                 updatedAt: date,
//             });

//             let password = "";
//             password = this.commonHelper.generatePassword();
//             const SupplierId = supplierDetails.id
//             await Auth.create({
//                 username: vendorEmail,
//                 password,
//                 accountId: SupplierId,
//                 accountType: 3
//             });
//             await this.emailHelper.sendEmail(vendorName, vendorEmail, 'You Have Been Invited', './public/templates/invite-vendor.template.html', { vendorName, SupplierId, password, vendorEmail });

//             return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'Vendor Invited Successfully', null, StatusCodes.SUCCESS))
//         }
//     }
//     catch (error) {
//         console.log(error, "error")
//         return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
//     }


// }

