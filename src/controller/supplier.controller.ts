
import { Op } from 'sequelize';
import { Request, Response, CommonHelper, EmailSender, StatusCodes, Supplier, Auth, Invoice, PurchaseOrder, Document } from '../shared/shared.module';
import fs from 'fs';


export class SupplierController {
    private commonHelper: CommonHelper;
    private emailHelper: EmailSender;
    constructor() {
        this.commonHelper = new CommonHelper();
        this.emailHelper = new EmailSender();
    }
    public getAllSuppliers = async (req: Request, res: Response) => {
        try {
            const { userType } = req.query


            const page = isNaN(parseInt(req.query.page as string, 10)) ? 1 : parseInt(req.query.page as string, 10);
            const pageSize = isNaN(parseInt(req.query.pageSize as string, 10)) ? 10 : parseInt(req.query.pageSize as string, 10);
            const offset = (page - 1) * pageSize;

            const whereClause: any = [{ is_deleted: 0 }];
            const addedby = req.query.addedby
            if (addedby) {
                whereClause.push({ addedby: '1' });
            }
            if (userType === '1') {
                whereClause.push({ addedby: '1' });
            }

            // Add filter for supplier name if provided
            if (Object.keys(req.query).includes('supplierName') && req.query.supplierName !== "") {
                whereClause.push({ name: { [Op.like]: `%${req.query.supplierName}%` } });
            }

            // Add filter for isMsme if provided
            if (Object.keys(req.query).includes('ismsme')) {
                whereClause.push({ isMsme: req.query.ismsme });
            }

            // Add filter for status being "approve" or "pending"
            whereClause.push({ status: { [Op.in]: ['approve', 'pending', 'reject','Inviting'] } });

            const suppliers = await Supplier.findAndCountAll({
                include: [
                    { model: PurchaseOrder, separate: true, include: [{ model: Invoice, separate: true }] }
                ],
                offset,
                limit: pageSize,
                where: whereClause,
                order: [['id', 'DESC']]
            });

            // // Fetch Super-admin suppliers separately
            // const SupperAdminSuppliers = await Supplier.findAndCountAll({
            //     include: [
            //         { model: PurchaseOrder, separate: true, include: [{ model: Invoice, separate: true }] }
            //     ],
            //     offset,
            //     limit: pageSize,
            //     where: [{ addedby: 'Super-admin' }],
            //     order: [['id', 'DESC']]
            // });

            // Calculate values for each supplier
            const supplierData = suppliers.rows.map((supplier) => {
                let poCount = 0;
                let totalPoValue = 0;
                let totalPaidAmount = 0;
                let totalUnPaidAmount = 0;

                supplier.dataValues.PurchaseOrders.forEach((po) => {
                    poCount++;
                    totalPoValue += parseFloat(po.poValue);

                    po.Invoices.forEach((invoice) => {
                        if (invoice.status === "PAID") {
                            totalPaidAmount += parseFloat(invoice.totalInvoiceValue);
                        } else if (invoice.status !== "PAID") {
                            totalUnPaidAmount += parseFloat(invoice.totalInvoiceValue);
                        }
                    });
                });

                return {
                    ...supplier.dataValues,
                    poCount,
                    totalPoValue,
                    totalPaidAmount,
                    totalUnPaidAmount,
                };
            });

            // Return the response
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse({ rows: supplierData, count: suppliers.count }, null, null, StatusCodes.SUCCESS));
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR));
        }
    }



    public addSuppliers = async (req: Request, res: Response) => {
        try {
            const incomingData = req.body;
            const date = new Date();
            if (incomingData.length > 0) {
                for (const item of incomingData) {
                    console.log(item, "item data is coming ");
                    let supplierDetails = await Supplier.findOne({ where: { emailid: item.email }, raw: true });

                    let password = "";
                    const {
                        vendorname,
                        vendoradd,
                        vendorcity,
                        vendorstate,
                        pincode,
                        country,
                        website,
                        officeno,
                        faxno,
                        panno,
                        gstregistrationno,
                        contacttitle,
                        contactname,
                        contacttelno,
                        desgination,
                        mobileno,
                        emailid,
                        ownername,
                        owneremail,
                        ownermobileno,
                        bankname,
                        bankbranch,
                        bankifs,
                        bankmicrno,
                        accholder,
                        accno,
                        acctype,
                        bankaddress,
                        bankcity,
                        bankpincode,
                        bankstate,
                        companyPAN,
                        gstregistration,
                        cheque,
                        ismsme,
                        incorporation,
                        other,
                    } = item;

                    console.log(item, "sssssssssssssssssssssssssssssssssssssssssssssssss");

                    if (!supplierDetails) {
                        supplierDetails = await Supplier.create({
                            vendorname,
                            vendoradd,
                            vendorcity,
                            vendorstate,
                            pincode,
                            country,
                            website,
                            officeno,
                            faxno,
                            panno,
                            gstregistrationno,
                            contacttitle,
                            contactname,
                            contacttelno,
                            desgination,
                            mobileno,
                            emailid,
                            ownername,
                            owneremail,
                            ownermobileno,
                            bankname,
                            bankbranch,
                            bankifs,
                            bankmicrno,
                            accholder,
                            accno,
                            acctype,
                            bankaddress,
                            bankcity,
                            bankpincode,
                            bankstate,
                            companyPAN,
                            gstregistration,
                            cheque,
                            ismsme,
                            incorporation,
                            other,
                            createdAt: date,
                            updatedAt: date,
                        });

                        password = this.commonHelper.generatePassword();

                        await Auth.create({
                            username: item.email,
                            password,
                            accountId: supplierDetails.id,
                            accountType: 3
                        });
                    } else {
                        const authDetails = await Auth.findOne({ where: { accountId: supplierDetails.id, accountType: 3 }, raw: true });
                        password = authDetails.password;
                        console.log(password, 'passsssssssssssssssssssssssssssssssss');
                    }

                    await this.emailHelper.sendEmail(vendorname, emailid, 'YOU HAVE BEEN ADDED AS SUPPLIER', './public/templates/supplier-submitted.template.html', { username: emailid, password, vendorname });
                }
                return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'SUPPLIERS CREATED', null, StatusCodes.SUCCESS))
            } else {
                return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'NO DATA', null, StatusCodes.SUCCESS))
            }
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }



    // public addSupplierIndividually = async (req: Request, res: Response) => {

    //     try {
    //         const incomingData = JSON.parse(req.body.data);
    //         const SupplierId = req.body.SupplierId;
    //         console.log(SupplierId, "SupplierId");

    //         const date = new Date();
    //         const files: any = req.files;

    //         const {
    //             vendorname,
    //             vendoradd,
    //             vendorcity,
    //             vendorstate,
    //             pincode,
    //             country,
    //             website,
    //             officeno,
    //             faxno,
    //             panno,
    //             gstregistrationno,
    //             contacttitle,
    //             contactname,
    //             contacttelno,
    //             desgination,
    //             mobileno,
    //             emailid,
    //             ownername,
    //             owneremail,
    //             ownermobileno,
    //             bankname,
    //             bankbranch,
    //             bankifs,
    //             bankmicrno,
    //             accholder,
    //             accno,
    //             acctype,
    //             bankaddress,
    //             bankcity,
    //             bankpincode,
    //             bankstate,
    //             companyPAN,
    //             gstregistration,
    //             cheque,
    //             ismsme,
    //             incorporation,
    //             other,
    //             userType,
    //             documents
    //         } = incomingData;


    //         const existingSupplier = await Supplier.findOne({ where: { emailid } });

    //         if (existingSupplier) {
    //             // Email already exists, handle the scenario (e.g., return an error)
    //             return res.status(StatusCodes.CLIENTERROR).json(this.commonHelper.getResponse(null, null, 'Supplier with this email already exists', StatusCodes.CLIENTERROR));
    //         }




    //         console.log(incomingData);
    //         if (incomingData) {
    //             let supplierDetails;
    //             let password = "";

    //             // If SupplierId is provided, update the existing supplier, otherwise create a new one
    //             if (SupplierId !== undefined) {
    //                 supplierDetails = await Supplier.findOne({ where: { id: SupplierId }, raw: true });
    //             }

    //             if (!supplierDetails) {
    //                 supplierDetails = await Supplier.create({
    //                     vendorname,
    //                     vendoradd,
    //                     vendorcity,
    //                     vendorstate,
    //                     pincode,
    //                     country,
    //                     website,
    //                     officeno,
    //                     faxno,
    //                     panno,
    //                     gstregistrationno,
    //                     contacttitle,
    //                     contactname,
    //                     contacttelno,
    //                     desgination,
    //                     mobileno,
    //                     emailid,
    //                     ownername,
    //                     owneremail,
    //                     ownermobileno,
    //                     bankname,
    //                     bankbranch,
    //                     bankifs,
    //                     bankmicrno,
    //                     accholder,
    //                     accno,
    //                     acctype,
    //                     bankaddress,
    //                     bankcity,
    //                     bankpincode,
    //                     bankstate,
    //                     companyPAN,
    //                     gstregistration,
    //                     cheque,
    //                     ismsme,
    //                     incorporation,
    //                     other,
    //                     addedby: userType,
    //                     status: 'pending',
    //                     comment: "NA",
    //                     createdAt: date,
    //                     updatedAt: date,
    //                 });

    //                 password = this.commonHelper.generatePassword();

    //                 await Auth.create({
    //                     username: emailid,
    //                     password,
    //                     accountId: supplierDetails.id,
    //                     accountType: 3
    //                 });

    //                 this.commonHelper.createDirectory(`./public/permanent/`, supplierDetails.id);
    //             } else {
    //                 await Supplier.update({
    //                     vendorname,
    //                     vendoradd,
    //                     vendorcity,
    //                     vendorstate,
    //                     pincode,
    //                     country,
    //                     website,
    //                     officeno,
    //                     faxno,
    //                     panno,
    //                     gstregistrationno,
    //                     contacttitle,
    //                     contactname,
    //                     contacttelno,
    //                     desgination,
    //                     mobileno,
    //                     emailid,
    //                     ownername,
    //                     owneremail,
    //                     ownermobileno,
    //                     bankname,
    //                     bankbranch,
    //                     bankifs,
    //                     bankmicrno,
    //                     accholder,
    //                     accno,
    //                     acctype,
    //                     bankaddress,
    //                     bankcity,
    //                     bankpincode,
    //                     bankstate,
    //                     companyPAN,
    //                     gstregistration,
    //                     cheque,
    //                     ismsme,
    //                     incorporation,
    //                     other,
    //                     status: 'pending',
    //                     comment: "NA",
    //                     updatedAt: date,
    //                 }, { where: { id: SupplierId } });
    //                 this.commonHelper.createDirectory(`./public/permanent/`, supplierDetails.id);
    //             }

    //             // Save documents
    //             if (files && documents) {
    //                 for (let i = 0; i < Math.min(files.length, documents.length); i++) {
    //                     const file = files[i];
    //                     const doc = documents[i];

    //                     await Document.create({
    //                         supplierId: supplierDetails.id,
    //                         documentType: doc.documentType,
    //                         documentName: file.filename,
    //                         documentPath: `./public/permanent/${supplierDetails.id}/` + file.filename
    //                     });

    //                     console.log('supplier password',password);
    //                     this.commonHelper.move(`${file.destination}/${file.filename}`, `./public/permanent/${supplierDetails.id}/` + file.filename);
    //                 }
    //             }

    //             // Send email notification to the supplier
    //             await this.emailHelper.sendEmail(vendorname, emailid, 'YOU HAVE BEEN ADDED AS SUPPLIER', './public/templates/supplier-submitted.template.html', { username: emailid, password, vendorname, SupplierId });

    //             return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'Supplier Added Successfully', null, StatusCodes.SUCCESS));
    //         }
    //     } catch (error) {
    //         console.log(error, "error");
    //         return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR));
    //     }
    // }


    public addSupplierIndividually = async (req: Request, res: Response) => {
        try {
            // Ensure correct parsing and validation of incoming data
            const incomingData = JSON.parse(req.body.data);
            const SupplierId = req.body.SupplierId;
            const date = new Date();
            const files: any = req.files;

            // Destructure necessary fields from incoming data
            const {
                emailid,
                userType,
                documents
            } = incomingData;

            // Check if emailid already exists in Supplier table
            const existingSupplier = await Supplier.findOne({ where: { emailid } });

            if (existingSupplier) {
                // Email already exists, return an error response
                return res.status(StatusCodes.BADREQUEST).json(this.commonHelper.getResponse(null, null, 'Supplier with this email already exists', StatusCodes.BADREQUEST));
            }

            // Initialize variables
            let supplierDetails;
            let password = "";

            // Determine whether to create or update supplier based on SupplierId presence
            if (SupplierId !== undefined) {
                supplierDetails = await Supplier.findOne({ where: { id: SupplierId }, raw: true });
            }

            // Create new supplier if SupplierId not found
            if (!supplierDetails) {
                supplierDetails = await Supplier.create({
                    ...incomingData,
                    addedby: userType,
                    status: 'pending',
                    comment: "NA",
                    createdAt: date,
                    updatedAt: date,
                });

                // Generate password for the new supplier
                password = this.commonHelper.generatePassword();

                // Create Auth entry for login credentials
                await Auth.create({
                    username: emailid,
                    password,
                    accountId: supplierDetails.id,
                    accountType: 3
                });

                // Create directory for supplier's documents
                this.commonHelper.createDirectory(`./public/permanent/`, supplierDetails.id);
            } else {
                // Update existing supplier details
                await Supplier.update({
                    ...incomingData,
                    status: 'pending',
                    comment: "NA",
                    updatedAt: date,
                }, { where: { id: SupplierId } });

                // Update directory for supplier's documents
                this.commonHelper.createDirectory(`./public/permanent/`, supplierDetails.id);
            }

            // Save uploaded documents associated with the supplier
            if (files && documents) {
                for (let i = 0; i < Math.min(files.length, documents.length); i++) {
                    const file = files[i];
                    const doc = documents[i];

                    // Create Document entry in database
                    await Document.create({
                        supplierId: supplierDetails.id,
                        documentType: doc.documentType,
                        documentName: file.filename,
                        documentPath: `./public/permanent/${supplierDetails.id}/` + file.filename
                    });

                    // Move uploaded file to permanent storage
                    this.commonHelper.move(`${file.destination}/${file.filename}`, `./public/permanent/${supplierDetails.id}/` + file.filename);
                }
            }

            // Send email notification to the supplier
            await this.emailHelper.sendEmail(supplierDetails.vendorname, emailid, 'YOU HAVE BEEN ADDED AS SUPPLIER', './public/templates/supplier-submitted.template.html', { username: emailid, password, vendorname: supplierDetails.vendorname, SupplierId });

            // Respond with success message
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'Supplier Added Successfully', null, StatusCodes.SUCCESS));
        } catch (error) {
            // Handle errors
            console.log(error, "error");
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR));
        }
    }



    public InviteVendor = async (req: Request, res: Response) => {
        try {
            const incomingData = req.body;
            const userType = req.body.userType;
            console.log(userType,"user type is coming ");
            const date = new Date();
            const {
                vendorName,
                vendorEmail,
                contactPerson,
                contactnumber,
            } = incomingData;
            if (incomingData) {


                const existingVendor = await Supplier.findOne({ where: { owneremail: vendorEmail } });

                if (existingVendor) {
                    return res.status(StatusCodes.CONFLICT).json(this.commonHelper.getResponse(null, 'Vendor email already exists', null, StatusCodes.CONFLICT));
                }

                console.log('existingVendor','existingVendor',existingVendor);


                const supplierDetails = await Supplier.create({
                    status: 'Inviting',
                    name:vendorName,
                    email:vendorEmail,
                    comment: "NA",
                    contactname:contactPerson,
                    contactPerson:contactnumber,
                    owneremail: vendorEmail,
                    addedby:userType,

                    createdAt: date,
                    updatedAt: date,
                });



                let password = "";

                password = this.commonHelper.generatePassword();
                const SupplierId = supplierDetails.id
                await Auth.create({
                    username: vendorEmail,
                    password,
                    accountId: SupplierId,
                    accountType: 3
                });
                await this.emailHelper.sendEmail(vendorName, vendorEmail, 'You Have Been Invited', './public/templates/invite-vendor.template.html', { vendorName, SupplierId, password, vendorEmail });

                return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'Vendor Invited Successfully', null, StatusCodes.SUCCESS))
            }
        }
        catch (error) {
            console.log(error, "error")
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }

    }


    public approveSupplier = async (req: Request, res: Response) => {
        try {
            const SupplierId = req.query.supplierId;
            const Comment = req.query.comment;
            console.log(Comment, req.query, req, "Comment");

            const Details = await Auth.findOne({ where: { accountId: SupplierId, accountType: 3 }, attributes: ['username', 'password'], raw: true })
            const suppliername = await Supplier.findOne({ where: { id: SupplierId }, attributes: ['vendorname', 'emailid'], raw: true })
            const email = suppliername.emailid
            const pass = Details.password
            const username = Details.username
            const supplierDetails = await Supplier.update({ status: "approve", comment: Comment }, { where: { id: SupplierId } })
            await this.emailHelper.sendEmail(suppliername.vendorName, email, 'Your Form Has Been Approve', './public/templates/approve-vendor.template.html', { username, pass });
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(supplierDetails, 'Supplier Approve Successfully', null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }

    }
    public rejectSupplier = async (req: Request, res: Response) => {
        try {
            const SupplierId = req.query.supplierId;
            const Comment = req.query.comment;
            const supplierDetails = await Supplier.update({ status: "reject", comment: Comment }, { where: { id: SupplierId } })
            const Details = await Auth.findOne({ where: { accountId: SupplierId, accountType: 3 }, attributes: ['username', 'password'], raw: true })
            const suppliername = await Supplier.findOne({ where: { id: SupplierId }, attributes: ['vendorname'], raw: true })

            await this.emailHelper.sendEmail(suppliername.vendorName, Details.username, 'Your Form Has Been Rejected', './public/templates/reject-vendor.template.html', { SupplierId });
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(supplierDetails, 'Supplier Reject Successfully', null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }

    }


    public deleteSupplierById = async (req: Request, res: Response) => {
        try {
            const SupplierId = req.query.SupplierId;

            const supplierDetails = await Supplier.update({ is_deleted: 1 }, { where: { id: SupplierId } })
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(supplierDetails, 'Supplier Deleted Successfully', null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }


    public getSupplierById = async (req: Request, res: Response) => {
        try {

            const SupplierId = req.query.SupplierId;

            const suppliers = await Supplier.findOne({
                include: [
                    {
                        model: PurchaseOrder, separate: true,
                        include: [{ model: Invoice, separate: true, }]
                    },
                    {
                        model: Document, separate: true
                    }

                ],
                where: {
                    id: SupplierId
                },

            });
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse({ rows: suppliers }, null, null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }

    public downloadSupplierDocument = async (req: Request, res: Response) => {
        try {
            const downloadPath = "" + req.query.path;
            return res.download(downloadPath);
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }
    public deleteSupplierDocument = async (req: Request, res: Response) => {
        try {
            const filePath = req.query.path as string;

            // Delete the file from the file system
            fs.unlink(filePath, async (err) => {
                if (err) {
                    // Handle error if file deletion fails

                    return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, 'Error deleting file', StatusCodes.SERVERERROR));
                }

                // Delete the corresponding record from the Document table
                await Document.destroy({ where: { documentPath: filePath } });

                return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'File and record deleted successfully', null, StatusCodes.SUCCESS));
            });
        } catch (error) {
            // Handle other errors
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR));
        }
    }

    public classificationBulkUpload = async (req, res) => {
        const incomingData = req.body;
        console.log(incomingData, "incomingData");
        const todaysDate = new Date();

        try {
            for (let index = 0; index < incomingData.data.length; index++) {
                const ClassificationBulk = incomingData.data[index];
                await Supplier.create({
                    website: ClassificationBulk.Category,
                    vendorname: ClassificationBulk.SupplierName,
                    desgination: ClassificationBulk.Designation,
                    emailid: ClassificationBulk.EmailID,
                    ownername: ClassificationBulk.ReceivableName,
                    mobileno: ClassificationBulk.PhoneNumber,
                    gstregistrationno: ClassificationBulk.GSTnumber,
                    ismsme: ClassificationBulk.MSME,
                    panno: ClassificationBulk.PANNumber,
                    bankname: ClassificationBulk.BankName,
                    accno: ClassificationBulk.BankAccountnumber,
                    bankifs: ClassificationBulk.IFSCcode,
                    bankbranch: ClassificationBulk.Branch,
                    status: 'pending',
                    created_at: todaysDate,
                    updated_at: todaysDate,
                });

                if (index + 1 === incomingData.data.length) {
                    return res.json({
                        status: 200,
                        message: " created successfully.",
                    });
                }
            }
        } catch (error) {
            console.error("Error in entity creation:", error);
            return res.status(500).json({
                status: 500,
                message: "Internal Server Error",
            });
        }
    };


    public getAllSuppliersForDropdown = async (req: Request, res: Response) => {
        try {

            const suppliers = await Supplier.findAndCountAll({
                include: [
                    { model: PurchaseOrder, separate: true, include: [{ model: Invoice, separate: true, }] }
                ],
                where: { is_deleted: 0 },
                order: [['id', 'DESC']]
            });
            const supplierData = suppliers.rows.map((supplier) => {
                // Calculate values for each supplier
                let poCount = 0;
                let totalPoValue = 0;
                let totalPaidAmount = 0;
                let totalUnPaidAmount = 0;

                supplier.dataValues.PurchaseOrders.forEach((po) => {
                    poCount++;
                    totalPoValue += parseFloat(po.poValue);

                    po.Invoices.forEach((invoice) => {
                        if (invoice.status === "PAID") {
                            totalPaidAmount += parseFloat(invoice.totalInvoiceValue);
                        } else if (invoice.status !== "PAID") {
                            totalUnPaidAmount += parseFloat(invoice.totalInvoiceValue);
                        }
                    });
                });

                // Return an object with the calculated values and supplier details
                return {
                    ...supplier.dataValues,
                    poCount,
                    totalPoValue,
                    totalPaidAmount,
                    totalUnPaidAmount,
                };
            });
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse({ rows: supplierData, count: suppliers.count }, null, null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }

}
