
import { Op } from 'sequelize';
import { Request, Response, CommonHelper, EmailSender, StatusCodes, Supplier, Auth, Invoice, PurchaseOrder } from '../shared/shared.module';
// import { result } from 'lodash';

export class VendorMasterController {
    private commonHelper: CommonHelper;
    private emailHelper: EmailSender;
    constructor() {
        this.commonHelper = new CommonHelper();
        this.emailHelper = new EmailSender();
    }
    public getAllSuppliers = async (req: Request, res: Response) => {
        try {
            const page = isNaN(parseInt(req.query.page as string, 10)) ? 1 : parseInt(req.query.page as string, 10);
            const pageSize = isNaN(parseInt(req.query.pageSize as string, 10)) ? 10 : parseInt(req.query.pageSize as string, 10);
            const offset = (page - 1) * pageSize;
            const whereClause: any = [{ is_deleted: 0 }];
            if (Object.keys(req.query).includes('supplierName') && req.query.supplierName !== "") {
                whereClause.push({ name: { [Op.like]: `%${req.query.supplierName}%` } });
            }
            if (Object.keys(req.query).includes('ismsme')) {
                whereClause.push({ isMsme: req.query.ismsme });
            }
            const suppliers = await Supplier.findAndCountAll({
                include: [
                    { model: PurchaseOrder, separate: true, include: [{ model: Invoice, separate: true, }] }
                ],
                offset,
                limit: pageSize,
                where: whereClause,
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

    public addSuppliers = async (req: Request, res: Response) => {
        try {
            const incomingData = req.body;
            const date = new Date();
            if (incomingData.length > 0) {
                for (const item of incomingData) {
                    console.log(item, "item data is coming ")
                    let supplierDetails = await Supplier.findOne({ where: { emailid: item.email }, raw: true });

                    let password = "";
                    const { vendorname,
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
                        other, } = item;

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
                            updateddAt: date,
                        }, { raw: true });
                        console.log(supplierDetails, "supplier details")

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
                    // item = { ...item, supplierId: supplierDetails.id }
                    // const poDetails = await Supplier.create(item);
                    // this.commonHelper.createDirectory('./public/permanent', poDetails.id);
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


    public addVendorIndividually = async (req: Request, res: Response) => {
        try {
            const incomingData = req.body;
            const userType = req.body.userType;
            console.log(userType, req.body,"user type is coming ")
            const SupplierId = req.body.SupplierId;
            console.log(SupplierId,userType,req.body, "SupplierId");

            const date = new Date();
            const files: any = req.files;
            console.log(files, req.files, "Files--------------");

                 // If SupplierId is provided, update the existing supplier, otherwise create a new one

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

            } = incomingData;
            console.log(incomingData);
            if (incomingData) {
                let supplierDetails;
                let password = "";

                // If SupplierId is provided, update the existing supplier, otherwise create a new one
                if (SupplierId !== undefined) {
                    supplierDetails = await Supplier.findOne({ where: { id: SupplierId }, raw: true });
                }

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
                        addedby:userType,
                        status: 'pending',
                        comment: "NA",
                        createdAt: date,
                        updatedAt: date,
                    });

                    password = this.commonHelper.generatePassword();

                    await Auth.create({
                        username: emailid,
                        password,
                        accountId: supplierDetails.id,
                        accountType: 3
                    });

                } else {
                    await Supplier.update({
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
                        addedby:userType,
                        status: 'pending',
                        comment: "NA",
                        updatedAt: date,
                    }, { where: { id: SupplierId } });
                }
                // Send email notification to the supplier
                await this.emailHelper.sendEmail(vendorname, emailid, 'YOU HAVE BEEN ADDED AS SUPPLIER', './public/templates/supplier-submitted.template.html', { username: emailid, password, vendorname,SupplierId });

                return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'Supplier Added Successfully', null, StatusCodes.SUCCESS));
            }
        } catch (error) {
            console.log(error, "error");
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR));
        }
    }


    public InviteSuperAdminVendor = async (req: Request, res: Response) => {
        try {
            const incomingData = req.body;
            console.log(incomingData,"dadadadadadadadadaa")

            const date = new Date();
            const {
                vendorName,
                vendorEmail,

            } = incomingData;
            console.log(incomingData);
            if (incomingData) {
                const supplierDetails = await Supplier.create({
                    status: 'Inviting',
                    vendorName,
                    owneremail:vendorEmail,
                    addedby :incomingData.userType,
                    createdAt: date,
                    updatedAt: date,
                });
                let password = "";
                password = this.commonHelper.generatePassword();
                const SupplierId= supplierDetails.id
                const userType = incomingData.userType
                await Auth.create({
                    username: vendorEmail,
                    password,
                    accountId: SupplierId,
                    accountType: 3
                });
                await this.emailHelper.sendEmail(vendorName, vendorEmail, 'You Have Been Invited', './public/templates/invite-super-admin-vendor.template.html', { vendorName,SupplierId,userType });

                return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'Vendor Invited Successfully', null, StatusCodes.SUCCESS))
            }
        }
        catch (error) {
            console.log(error, "error")
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }

    }

}
