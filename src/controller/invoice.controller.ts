
import { Sequelize } from 'sequelize';
import { Request, Response, CommonHelper, EmailSender, StatusCodes, PurchaseOrder, Invoice, User, Document, Supplier } from '../shared/shared.module';
import archiver from 'archiver';
import fs from 'fs';
import path from 'path';
import { Op } from 'sequelize';
import AdmZip from 'adm-zip';
// import cron from 'node-cron';
import moment from 'moment';

export class InvoiceController {
    private commonHelper: CommonHelper;
    private emailHelper: EmailSender;

    constructor() {
        this.commonHelper = new CommonHelper();
        this.emailHelper = new EmailSender();
    }

    public addInvoice = async (req: Request, res: Response) => {
        // try {


            const incomingData = JSON.parse(req.body.data);
            const files: any = req.files;

            console.log('i am tracking the allinvoice api');


            const { supplierName, poId, poNo, invoiceNo, invoiceDate, invoiceValue, igstValue, cgstValue, sgstValue, paymentDueDate, gstValue, totalInvoiceValue, description, serviceFrom, serviceTo, irnNumber } = incomingData;

            console.log('i am tracking the allinvoice api again');
              const invDetails = await Invoice.create({ poId, invoiceNo, invoiceDate, invoiceValue, igstValue, cgstValue, paymentDueDate, sgstValue, gstValue, totalInvoiceValue, description, serviceFrom, serviceTo, irnNumber });
            this.commonHelper.createDirectory(`./public/permanent/${poId}`, invDetails.id);

            console.log('i am tracking the allinvoice api again and again',invDetails);
            if (files) {
                files.map(async file => {
                    const docTypeDetails = incomingData.documents.filter(dt => dt.documentName === file.originalname);
                    await Document.create({ invoiceId: invDetails.id, documentType: docTypeDetails[0].documentType, documentName: file.filename, documentPath: `./public/permanent/${poId}/${invDetails.id}/` + file.filename });
                    this.commonHelper.move(`${file.destination}/${file.filename}`, `./public/permanent/${poId}/${invDetails.id}/` + file.filename);
                });
            }

            console.log('i am tracking the allinvoice api again0000000000000000');
            const users = await User.findAll({ raw: true });
            for (const user of users) {
                this.emailHelper.sendEmail(user.firstName, user.emailId, 'Invoice Submitted', './public/templates/invoice-submitted.template.html', { username: user.firstName, poNo, invoiceNo, invoiceValue, supplierName });
            }
            console.log('i am tracking the allinvoice api here i am finding the data-------',users);
            const totalInvoicesAmount = await Invoice.findAll({
                attributes: [
                    [Sequelize.fn('COUNT', Sequelize.col('*')), 'transaction_count'],
                    [Sequelize.fn('SUM', Sequelize.col('totalInvoiceValue')), 'transaction_value'],
                ],
                where: { poId },
                raw: true
            }).then(result => result).catch(error => {
                console.log(error);
            });


            console.log('i here tracking povalue',);
            const poValue = await PurchaseOrder.findOne({
                where: {
                    id: poId
                },
                raw: true
            }).then(result => result.poValue).catch(error => {
                console.log(error);
            });

            console.log('i am tracking the allinvoice api',poValue);

            if (parseInt(poValue, 10) === totalInvoicesAmount[0].transaction_value) {
                await PurchaseOrder.update(
                    {
                        status: '2'
                    }, {
                    where: {
                        id: poId
                    }
                }).then(result => {
                    console.log(result, "-RESULT");
                }).catch(error => {
                    console.log(error, "error");
                });
            }

            console.log('last tracking before catch',poValue);

            // Schedule the cron job
            const dueDate = moment(paymentDueDate).toDate();
            console.log('Date;;---',dueDate)
            // const job = cron.schedule(dueDate.toISOString(), async () => {
                // const users = await User.findAll({ raw: true });
                // for (const user of users) {
                //     this.emailHelper.sendEmail(user.firstName, user.emailId, 'Payment Due Reminder', './public/templates/payment-due.template.html', { username: user.firstName, poNo, invoiceNo, invoiceValue, supplierName });
                // }
            //     job.stop(); // Stop the cron job after it runs once
            // }, {
            //     scheduled: true,
            //     timezone: "Asia/Kolkata"
            // });

            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'INVOICE ADDED', null, StatusCodes.SUCCESS));
        // } catch (error) {
        //     console.log('lets console.in catch block');

        //     return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR));
        // }
    }

    // Invoice Bulk Upload
    public addBulkInvoices = async (req: Request, res: Response) => {
        try {
            const incomingData = JSON.parse(req.body.data);
            let files: any = req.files;
            if (files) {
                const zipPath = files[0].destination + '/' + files[0].filename;
                const zipFile = new AdmZip(zipPath);
                zipFile.extractAllTo(files[0].destination, true)
                fs.unlinkSync(zipPath);
            }
            for (const invoice of incomingData) {
                const { poId, invoiceNo, invoiceDate, invoiceValue, igstValue, cgstValue, sgstValue, gstValue, totalInvoiceValue, description, serviceFrom, serviceTo, irnNumber, invoiceCopy, deliveryChallan, completionCertificate, shippmentDetails, AgreementCopy } = invoice;
                const docTypes = [];
                if (invoiceCopy)
                    docTypes.push({ file: invoiceCopy, type: 'Invoice Copy' });
                if (deliveryChallan)
                    docTypes.push({ file: deliveryChallan, type: 'Delivery Challan' });
                if (completionCertificate)
                    docTypes.push({ file: completionCertificate, type: 'Completion Certificate' });
                if (shippmentDetails)
                    docTypes.push({ file: shippmentDetails, type: 'Shippment Details' });
                if (AgreementCopy)
                    docTypes.push({ file: AgreementCopy, type: 'Agreement Copy' });

                const invDetails = await Invoice.create({ poId, invoiceNo, invoiceDate, invoiceValue, igstValue, cgstValue, sgstValue, gstValue, totalInvoiceValue, description, serviceFrom, serviceTo, irnNumber });
                this.commonHelper.createDirectory(`./public/permanent/${poId}`, invDetails.id);
                const destination = files[0].destination;
                files = fs.readdirSync(files[0].destination)
                if (files && docTypes.length > 0) {
                    files.map(async file => {
                        const docTypeDetails: any = docTypes.filter((docT, index) => docT.file.toLowerCase() === file.toLowerCase())[0];
                        if (docTypeDetails) {
                            await Document.create({ invoiceId: invDetails.id, documentType: docTypeDetails.type, documentName: file, documentPath: `./public/permanent/${poId}/${invDetails.id}/` + file });
                            this.commonHelper.move(`${destination}/${file}`, `./public/permanent/${poId}/${invDetails.id}/` + file);
                        }
                    });
                }
            }

            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'INVOICES ADDED', null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }

    public getAllInvoices = async (req: Request, res: Response) => {
        try {
            // const poId = req.query.poId;
            const page = isNaN(parseInt(req.query.page as string, 10)) ? 1 : parseInt(req.query.page as string, 10);
            const pageSize = isNaN(parseInt(req.query.pageSize as string, 10)) ? 10 : parseInt(req.query.pageSize as string, 10);
            const offset = (page - 1) * pageSize;
            const whereClause = [];
            // const poWhereClause=[]
            // whereClause.push({ poId });
            if (Object.keys(req.query).includes('invoiceStatus')) {
                if (req.query.invoiceStatus === 'PAID')
                    whereClause.push({ status: 'PAID' });
                else
                    whereClause.push({ status: { [Op.ne]: 'PAID' } });
            }
            if (Object.keys(req.query).includes('supplierId')) {
                const poIdArr = PurchaseOrder.findAll({
                    where: { supplierId: req.query.supplierId },
                    attributes: ['id'],
                }).then(result => result.map(ele => ele.id))
                whereClause.push({ poId: poIdArr })
                // poWhereClause.push({supplierId:req.query.supplierId})
            }
            if (Object.keys(req.query).includes('invoiceNo')) {
                whereClause.push({ invoiceNo: { [Op.like]: `%${req.query.invoiceNo}%` } });
            }
            if (Object.keys(req.query).includes('invoiceFromDate') && Object.keys(req.query).includes('invoiceToDate')) {
                whereClause.push({
                    invoiceDate: {
                        [Op.between]: [req.query.invoiceFromDate, req.query.invoiceoDate]

                    }
                });
            }
            const invoices = await Invoice.findAndCountAll({ where: whereClause, order: [['id', 'DESC']] }, { offset, limit: pageSize },);
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(invoices, null, null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }

    public getAllInvoicesTotalValue = async (req: Request, res: Response) => {
        try {
            const poId = req.query.poId;

            // Invoice.belongsTo(PurchaseOrder, { foreignKey: "id" , sourceKey: 'poId'})
            const invoices = await Invoice.findAll({
                // include: [
                //     { model: PurchaseOrder, attributes: ['poValue'] }
                // ],
                attributes: [
                    [Sequelize.fn('COUNT', Sequelize.col('*')), 'transaction_count'],
                    [Sequelize.fn('SUM', Sequelize.col('totalInvoiceValue')), 'transaction_value'],
                ],
                where: { poId },
            })
            const poValue = await PurchaseOrder.findOne({
                where: {
                    id: poId
                },
                raw: true
            }).then(result => {
                return result.poValue
            }).catch(error => {
                console.log(error)
            })
            const data = { invoices, poValue }
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(data, null, null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }

    public updateInvoice = async (req: Request, res: Response) => {
        try {
            const incomingData = req.body;
            const { id, comment, status, paymentDueDate, expensingDate } = incomingData;

            if (status === "PAID") {
                await Invoice.update({ comment, status }, { where: { id } });

                Invoice.hasMany(PurchaseOrder, { foreignKey: 'id' })
                Invoice.hasMany(Document, { foreignKey: 'invoiceId' })

                const InvoiceDetails = await Invoice.findOne({
                    include: [
                        { model: PurchaseOrder, include: [{ model: Supplier }] },
                        { model: Document }
                    ],
                    where: {
                        id
                    }, raw: true
                })
             await this.emailHelper.sendEmail(InvoiceDetails['PurchaseOrder.Supplier.name'], InvoiceDetails['PurchaseOrder.Supplier.email'], 'Invoice Paid', './public/templates/invoice-paid.html', { supplierName: InvoiceDetails['PurchaseOrder.Supplier.name'], invoiceNo: InvoiceDetails.invoiceNo, invoiceValue: InvoiceDetails.invoiceValue });
            } else {
                let paymentDueDateCustom
                if (paymentDueDate) {
                    paymentDueDateCustom = new Date(paymentDueDate)
                }
                await Invoice.update({ comment, status, paymentDueDate: paymentDueDateCustom ? paymentDueDateCustom : null, invoiceUploadedExpensing: expensingDate ? expensingDate : null }, { where: { id } });
            }
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'INVOICE UPDATED', null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }

    public getInvoicById = async (req: Request, res: Response) => {
        try {
            const poId = req.query.poId;

            Invoice.hasMany(PurchaseOrder, { foreignKey: 'id' })
            Invoice.hasMany(Document, { foreignKey: 'invoiceId' })
            const InvoiceDetails = await Invoice.findOne({
                include: [
                    { model: PurchaseOrder, include: [{ model: Supplier }] },
                    { model: Document }
                ],
                where: {
                    id: poId
                }
            })
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(InvoiceDetails, null, null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }

    public downloadInvoiceDocument = async (req: Request, res: Response) => {
        try {
            const downloadPath = "" + req.query.path;
            return res.download(downloadPath);
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }

    public downloadMultipleDocuments = async (req: Request, res: Response) => {
        try {
            if (!Object.keys(req.query).includes('poId'))
                return res.status(StatusCodes.NOTALLOWED).json(this.commonHelper.getResponse(null, null, "No invoice Id provided", StatusCodes.NOTALLOWED))
            if (!Object.keys(req.query).includes('invoiceId'))
                return res.status(StatusCodes.NOTALLOWED).json(this.commonHelper.getResponse(null, null, "No invoice Id provided", StatusCodes.NOTALLOWED))
            const invoiceId = req.query.invoiceId;
            const poId = req.query.poId;
            const parentDirectory = `./public/permanent/${poId}/${invoiceId}`;
            const archive = archiver('zip', {
                zlib: { level: 9 }, // Compression level (0-9)
            });
            const attachments = []
            fs.readdirSync(parentDirectory).forEach((filename) => {

                const filePath = path.join(parentDirectory, filename);
                attachments.push(filePath)
                archive.file(filePath, { name: filename });
            });
            // res.zip(attachments)
            // res.sendFile(fs.createReadStream(`${parentDirectory}/archive.zip`));
            // res.zip(attachments)
            // res.zip(attachments)
            archive.finalize().then(result => {
                res.set({
                    'Content-Type': 'application/zip',
                    'Content-Disposition': `attachment; filename=${invoiceId}.zip`
                });
                archive.pipe(res);
            });
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }
}