
import { Op } from 'sequelize';
import { Request, Response, CommonHelper, EmailSender, StatusCodes, Auth, Supplier, PurchaseOrder, Invoice, Document } from '../shared/shared.module';

// import { request } from 'http';

export class PurchaseOrderController {
    private commonHelper: CommonHelper;
    private emailHelper: EmailSender;
    constructor() {
        this.commonHelper = new CommonHelper();
        this.emailHelper = new EmailSender();
    }



    public addPOs = async (req: Request, res: Response) => {
        try {
            const incomingData = req.body;
            if (incomingData.length > 0) {

                for (const poData of incomingData) {
                    console.log(poData, "incoming data data data ")
                    let supplierDetails = await Supplier.findOne({ where: { emailid: poData.supplierEmail }, raw: true });
                    let password = "";
                    if (!supplierDetails) {
                        supplierDetails = await Supplier.create({ vendorname: poData.supplierName, emailid: poData.supplierEmail, isMsme: poData.isMsme }, { raw: true });
                        password = this.commonHelper.generatePassword();
                        await Auth.create({
                            username: poData.supplierEmail,
                            password,
                            accountId: supplierDetails.id,
                            accountType: 3
                        });
                    } else {
                        const authDetails = await Auth.findOne({ where: { accountId: supplierDetails.id, accountType: 3 }, raw: true });
                        password = authDetails.password;
                    }
                    const item = { ...poData, supplierId: supplierDetails.id }
                    const poDetails = await PurchaseOrder.create(item);
                    this.commonHelper.createDirectory('./public/permanent', poDetails.id);
                    this.emailHelper.sendEmail(item.supplierName, item.supplierEmail, 'Purchase Order Issued', './public/templates/po-issued.template.html', { supplierName: item.supplierName, poNo: item.poNo, poValue: item.poValue, username: item.supplierEmail, password });

                }

                return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'PO CREATED', null, StatusCodes.SUCCESS))
            } else {
                return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'NO DATA', null, StatusCodes.SUCCESS))
            }
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }
    public addPoManually = async (req: Request, res: Response) => {
        try {
            const incomingData = JSON.parse(req.body.data);
            const files: any = req.files;
            console.log(files, "file is coming ");

            console.log(incomingData, 'data is coming ');


            const {
                uuid, poNo, supplierName, supplierEmail, poValue, poDate, poDeliveryDate, poDescription, poDeliveryLocation, status, is_deleted, createdAt, updatedAt, price, quantity, hsnSacCode,
            } = incomingData

            const supplierDetails = await Supplier.findOne({ where: { emailid: supplierEmail }, raw: true });
            console.log(supplierDetails, "supplierDetails")
            const password = "";
            // if (!supplierDetails) {
            //     supplierDetails = await Supplier.create({ name: supplierName, emailid: supplierEmail, isMsme }, { raw: true });
            //     const Password = this.commonHelper.generatePassword();
            //     await Auth.create({
            //         username: supplierEmail,
            //         password :Password ,
            //         accountId: supplierDetails.id,
            //         accountType: 3
            //     });
            // } else {
            //     const authDetails = await Auth.findOne({ where: { accountId: supplierDetails.id, accountType: 3 }, raw: true });
            //     console.log(authDetails,"authDetails")
            //     password = authDetails.password;
            // }
            const PoDetails = await PurchaseOrder.create({
                uuid, poNo, poValue, poDate, poDeliveryDate, poDescription, poDeliveryLocation, supplierId: supplierDetails.id, status, is_deleted, createdAt, updatedAt, hsnSacCode, price, quantity
            });
            this.commonHelper.createDirectory(`./public/permanent/`, PoDetails.id);
            if (files) {
                files.map(async file => {
                    await Document.create({ contractId: PoDetails.id, documentType: 'Document', documentName: file.filename, documentPath: `./public/permanent/${PoDetails.id}/` + file.filename });
                    this.commonHelper.move(`${file.destination}/${file.filename}`, `./public/permanent/${PoDetails.id}/` + file.filename);
                });
            }
            this.emailHelper.sendEmail(supplierName, supplierEmail, 'Purchase Order Issued', './public/templates/po-issued.template.html', { supplierName, poNo, poValue, username: supplierEmail, password });
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(PoDetails, 'SUCCESS', null, StatusCodes.SUCCESS))
        }
        catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(error, null, error.message, StatusCodes.SERVERERROR))
        }
    }

    public getDeliveryLogStatuscount = async (req: Request, res: Response) => {
        try {


            const outOfDeliveryCount = await PurchaseOrder.count({ where: { poDeliveryStatus: 'Out for Delivery' } });
            const deliveredCount = await PurchaseOrder.count({ where: { poDeliveryStatus: 'delivered' } });
            const delayedCount = await PurchaseOrder.count({ where: { poDeliveryStatus: 'delayed' } });
            const inTransitCount = await PurchaseOrder.count({ where: { poDeliveryStatus: 'in Transit' } });


            const response = {
                outOfDeliveryCount,
                deliveredCount,
                delayedCount,
                inTransitCount

            };

            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(response, null, null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }

    public requestForDeliveryStatus = async (req: Request, res: Response) => {
        try {
            const incomingData = req.body;
            // console.log( incomingData.Supplier.emailid ," incomingData.Supplier.emailid ");


            if (incomingData) {
                await Supplier.findOne({ where: { emailid: incomingData.Supplier.emailid }, raw: true });
                console.log(incomingData, "incomingData")
                this.emailHelper.sendEmail(incomingData.Supplier.vendorname, incomingData.Supplier.emailid, 'Request To Update Delivery Status', './public/templates/request-for-delivery-status.template.html', { name: incomingData.Supplier.vendorname, poNo: incomingData.poNo, poValue: incomingData.poValue, username: incomingData.Supplier.emailid });
                console.log(this.emailHelper, "email sent sussessfully")
                return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'Mail Submitted', null, StatusCodes.SUCCESS))
            } else {
                return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'NO DATA', null, StatusCodes.SUCCESS))
            }
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }





    public UpdateDeliveryStatus = async (req: Request, res: Response) => {
        try {
            const incomingData = req.body;

            // Check if incomingData is provided
            if (!incomingData) {
                return res.status(StatusCodes.BADREQUEST).json(
                    this.commonHelper.getResponse(null, 'No data provided', null, StatusCodes.BADREQUEST)
                );
            }


            // Send email notification
            this.emailHelper.sendEmail(
                incomingData.supplierName,
                incomingData.Supplier.emailId,
                'Request To Update Delivery Status',
                './public/templates/request-for-delivery-status.template.html',
                { name: incomingData.Supplier.name, poNo: incomingData.poNo, poValue: incomingData.poValue, username: incomingData.Supplier.emailid }
            );

            // Now, update the delivery status in the database
            await PurchaseOrder.update(
                { poDeliveryStatus: incomingData.deliveryStatus },
                { where: { poNo: incomingData.poId } }
            );

            // Retrieve the updated Purchase Order from the database
            const updatedPoDetails = await PurchaseOrder.findOne({ where: { poNo: incomingData.poId } });

            return res.status(StatusCodes.SUCCESS).json(
                this.commonHelper.getResponse(updatedPoDetails, 'Delivery status updated and stored successfully', null, StatusCodes.SUCCESS)
            );
        } catch (error) {
            console.error('Error updating delivery status:', error);
            return res.status(StatusCodes.SERVERERROR).json(
                this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR)
            );
        }
    };

    // public getAllPOs = async (req: Request, res: Response) => {
    //     try {
    //         const whereClauseSupplier = [];
    //         const whereClausePo: any = [{ is_deleted: 0 }];
    //         if (Object.keys(req.query).includes('startDate') && Object.keys(req.query).includes('endDate')) {
    //             const startDate = req.query.startDate;
    //             const endDate = req.query.endDate;
    //             whereClausePo.push({ createdAt: { [Op.between]: [startDate, endDate] } });
    //         }
    //         if (Object.keys(req.query).includes('vendorname') && (req.query.vendorname !== "")) {
    //             whereClauseSupplier.push({ name: req.query.vendorname });
    //         }
    //         if (Object.keys(req.query).includes('supplierId') && (req.query.supplierId !== "")) {
    //             whereClausePo.push({ supplierId: req.query.supplierId });
    //         }
    //         console.log("item", req.query)
    //         if (Object.keys(req.query).includes('isMsme') && (req.query.isMsme !== "")) {
    //             whereClauseSupplier.push({ isMsme: req.query.isMsme });
    //         }
    //         if (Object.keys(req.query).includes('poNo') && (req.query.poNo !== "")) {
    //             whereClausePo.push({ poNo: { [Op.like]: `%${req.query.poNo}%` } });
    //         }
    //         const page = isNaN(parseInt(req.query.page as string, 10)) ? 1 : parseInt(req.query.page as string, 10);
    //         const pageSize = isNaN(parseInt(req.query.pageSize as string, 10)) ? 10 : parseInt(req.query.pageSize as string, 10);
    //         const offset = (page - 1) * pageSize;

    //         const poDetails = await PurchaseOrder.findAndCountAll({ include: [{ model: Supplier, where: whereClauseSupplier }, { model: Invoice, separate: true } ], where: whereClausePo, limit: pageSize, offset, order: [['id', 'DESC']] });
    //         return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(poDetails, 'SUCCESS', null, StatusCodes.SUCCESS))
    //     } catch (error) {
    //         return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
    //     }
    // }


    //     try {
    //         const whereClauseSupplier: any[] = [];
    //         const whereClausePo: any = { is_deleted: 0 };

    //         if (req.query.startDate && req.query.endDate) {
    //             const startDate = req.query.startDate as string;
    //             const endDate = req.query.endDate as string;
    //             whereClausePo.createdAt = { [Op.between]: [startDate, endDate] };
    //         }

    //         if (req.query.vendorname) {
    //             whereClauseSupplier.push({ name: req.query.vendorname });
    //         }

    //         if (req.query.supplierId) {
    //             whereClausePo.supplierId = req.query.supplierId;
    //         }

    //         if (req.query.isMsme) {
    //             whereClauseSupplier.push({ isMsme: req.query.isMsme });
    //         }

    //         if (req.query.poNo) {
    //             whereClausePo.poNo = { [Op.like]: `%${req.query.poNo}%` };
    //         }

    //         const page = parseInt(req.query.page as string, 10) || 1;
    //         const pageSize = parseInt(req.query.pageSize as string, 10) || 10;
    //         const offset = (page - 1) * pageSize;

    //         const poDetails = await PurchaseOrder.findAndCountAll({
    //             include: [{ model: Supplier, where: { [Op.and]: whereClauseSupplier } }, { model: Invoice, separate: true }],
    //             where: whereClausePo,
    //             limit: pageSize,
    //             offset,
    //             order: [['id', 'DESC']]
    //         });

    //         return res.status(StatusCodes.OK).json({
    //             success: true,
    //             message: 'SUCCESS',
    //             data: poDetails
    //         });
    //     } catch (error) {
    //         return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
    //             success: false,
    //             message: 'Internal Server Error',
    //             error: error.message
    //         });
    //     }
    // };



    public getAllPOs = async (req: Request, res: Response) => {
        console.log(`Page: ${req.query.page}, PageSize: ${req.query.pageSize}`);
    console.log('here paramaetes',req.query.startDate);
        try {
            const whereClauseSupplier = [];
            const whereClausePo: any = [{ is_deleted: 0 }];
            if (Object.keys(req.query).includes('startDate') && Object.keys(req.query).includes('endDate')) {
                const startDate = req.query.startDate;
                const endDate = req.query.endDate;
                whereClausePo.push({ createdAt: { [Op.between]: [startDate, endDate] } });
            }
            if (Object.keys(req.query).includes('vendorname') && (req.query.vendorname !== "")) {
                whereClauseSupplier.push({ name: req.query.vendorname });
            }
            if (Object.keys(req.query).includes('supplierId') && (req.query.supplierId !== "")) {
                whereClausePo.push({ supplierId: req.query.supplierId });
            }
            console.log("item", req.query)
            if (Object.keys(req.query).includes('isMsme') && (req.query.isMsme !== "")) {
                whereClauseSupplier.push({ isMsme: req.query.isMsme });
            }
            if (Object.keys(req.query).includes('poNo') && (req.query.poNo !== "")) {
                whereClausePo.push({ poNo: { [Op.like]: `%${req.query.poNo}%` } });
            }
            const page = isNaN(parseInt(req.query.page as string, 10)) ? 1 : parseInt(req.query.page as string, 10);
            const pageSize = isNaN(parseInt(req.query.pageSize as string, 10)) ? 10 : parseInt(req.query.pageSize as string, 10);
            const offset = (page - 1) * pageSize;

            // PurchaseOrder.belongsTo(Document, { foreignKey: 'id', targetKey: 'contractId' });
            PurchaseOrder.hasMany(Document, { foreignKey: 'contractId' });
            const poDetails = await PurchaseOrder.findAndCountAll({ include: [{ model: Supplier, where: whereClauseSupplier }, { model: Invoice, separate: true },
           {
                model: Document,

               }

            ], where: whereClausePo, limit: pageSize, offset, order: [['id', 'DESC']] });
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(poDetails, 'SUCCESS', null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }


    public getPOById = async (req: Request, res: Response) => {
        try {
            const poId = req.query.poId;
            PurchaseOrder.belongsTo(Document, { foreignKey: 'id', targetKey: 'contractId' });
            const poDetails = await PurchaseOrder.findOne({ include: [{ model: Supplier }, { model: Invoice, separate: true },  {
                model: Document,

               } ], where: { id: poId } });
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(poDetails, 'SUCCESS', null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }

    public deletePoById = async (req: Request, res: Response) => {
        try {
            const poId = req.query.poId;

            const poDetails = await PurchaseOrder.update({ is_deleted: 1 }, { where: { id: poId } })
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(poDetails, 'Deleted Successfully', null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }
    public UpdateDeliveryStatus1 = async (req: Request, res: Response) => {
        try {
            const { poId, poDeliveryStatus } = req.body;
            if (!poId || !poDeliveryStatus)
                console.log(poDeliveryStatus, "DEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE");
            {
                return res.status(StatusCodes.BADREQUEST).json(
                    this.commonHelper.getResponse(
                        null,
                        'Invalid data. Please provide poId and poDeliveryStatus.',
                        null,
                        StatusCodes.BADREQUEST
                    )
                );
            }
            console.log("poId", poId)

            await PurchaseOrder.update(
                { poDeliveryStatus },
                { where: { id: poId } }
            );
            return res
                .status(StatusCodes.SUCCESS)
                .json(
                    this.commonHelper.getResponse(null, 'Delivery status updated successfully', null, StatusCodes.SUCCESS
                    )
                );
        } catch (error) {
            console.error('Error updating delivery status:', error);
            return res
                .status(StatusCodes.SERVERERROR)
                .json(
                    this.commonHelper.getResponse(
                        null,
                        null,
                        error.message,
                        StatusCodes.SERVERERROR
                    )
                );
        }
    };


    public updateDeliveryStatus = async (req: Request, res: Response) => {
        try {
            const date = new Date()
            const poData = req.body;
            const poDeliveryStatus = req.body.poDeliveryStatus;

            console.log("poData", poData);

            await PurchaseOrder.update(
                {
                    poDeliveryStatus: poDeliveryStatus.poDeliveryStatus,
                    intransitdate: date,
                    outofdeliverydate: date,



                },
                { where: { poNo: poData.poId } }
            );

            return res
                .status(StatusCodes.SUCCESS)
                .json(
                    this.commonHelper.getResponse(
                        null,
                        'Delivery status updated successfully',
                        null,
                        StatusCodes.SUCCESS
                    )
                );
        } catch (error) {
            console.error('Error updating delivery status:', error);
            return res
                .status(StatusCodes.SERVERERROR)
                .json(
                    this.commonHelper.getResponse(
                        null,
                        null,
                        error.message,
                        StatusCodes.SERVERERROR
                    )
                );
        }
    };
    public pos = async (req: Request, res: Response) => {
        try {
            const poNo = req.query.id;
            console.log("poid", poNo);

            if (!poNo) {
                return res.status(StatusCodes.BADREQUEST).json(this.commonHelper.getResponse(null, 'ERROR', 'Purchase Order ID is required', StatusCodes.BADREQUEST));
            }

            const poDetails = await PurchaseOrder.findOne({ include: [{ model: Supplier }, { model: Invoice, separate: true }], where: { id: poNo } });

            // Check if poDetails is null
            if (!poDetails) {
                return res.status(StatusCodes.NOTFOUND).json(this.commonHelper.getResponse(null, 'ERROR', 'Purchase Order not found', StatusCodes.NOTFOUND));
            }

            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(poDetails, 'SUCCESS', null, StatusCodes.SUCCESS));
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, 'ERROR', error.message, StatusCodes.SERVERERROR));
        }
    }


}