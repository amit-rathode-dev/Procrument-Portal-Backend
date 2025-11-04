
// import { log } from 'console';

// import { log } from 'console';
import { Request, Response, CommonHelper, StatusCodes, PurchaseOrder, Invoice, Supplier, VendorStock } from '../shared/shared.module';
import {Sequelize} from 'sequelize';
import { Op } from 'sequelize';

export class DashboardController {
    private commonHelper: CommonHelper
    constructor() {
        this.commonHelper = new CommonHelper();
    }


    public getAllInvoices = async (req: Request, res: Response) => {
        try {
            console.log(req.query,'_____________________------');

            const moment = require('moment');
            const whereClause = []
            const poWhereClause = []
            if (Object.keys(req.query).includes('fromDate') && Object.keys(req.query).includes('todate') && req.query.fromDate !== null && req.query.todate !== null && req.query.fromDate !== "" && req.query.todate !== "") {
                const fromDate = req.query.fromDate ? moment(req.query.fromDate).startOf('day') : null;
                const toDate = req.query.todate ? moment(req.query.todate).endOf('day') : null;
                console.log(fromDate, toDate, '---date')
                whereClause.push({

                        invoiceDate: {
                            [Op.between]: [fromDate, toDate]
                        }
                });

            }

            if (Object.keys(req.query).includes('status') && req.query.status !== "") {
                whereClause.push({ status: req.query.status });
            }
            if (Object.keys(req.query).includes('supplierId') && req.query.status !== "") {
                poWhereClause.push({ supplierId: req.query.supplierId });
            }
            if (Object.keys(req.query).includes('supplierId') && req.query.status !== "") {
                poWhereClause.push({ is_deleted: 0 } );
            }

            console.log(poWhereClause,'poWhereClause---------------')

            console.log(whereClause,'whereClause');

            Invoice.hasMany(PurchaseOrder, { foreignKey: 'id' })
            const InvoiceDetails = await Invoice.findAndCountAll({
                include: [
                    { model: PurchaseOrder, include: [{ model: Supplier }],where:poWhereClause },
                ],
                where: whereClause,
                order: [['id', 'DESC']]

            })
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(InvoiceDetails, null, null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }

    // ---------------------
    public getAllDueInvoices = async (req: Request, res: Response) => {
        try {
            console.log(req.query, '_____________________------');

            const moment = require('moment');

            const whereClause: any = {};

            if (req.query.fromDate && req.query.todate) {
                const fromDate = moment(req.query.fromDate).startOf('day');
                const toDate = moment(req.query.todate).endOf('day');
                console.log(fromDate, toDate, '---date');
                whereClause.invoiceDate = { [Op.between]: [fromDate, toDate] };
            }


            if (req.query.status) {
                whereClause.status = req.query.status;
            }


            const today = moment().startOf('day');
            const next21Days = moment().add(21, 'days').endOf('day');
            whereClause.paymentDueDate = { [Op.between]: [today, next21Days] };

            console.log(whereClause, 'whereClause');



            const InvoiceDetails = await Invoice.findAndCountAll({
                where: whereClause,
                order: [['id', 'DESC']]
            });

            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(InvoiceDetails, null, null, StatusCodes.SUCCESS));
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR));
        }
    }







    // public getAllPurchaseOrders = async (req: Request, res: Response) => {
    //     try {

    //         const whereClause = [];
    //         if (Object.keys(req.query).includes('supplierId') && (req.query.supplierId !== "")) {
    //             whereClause.push({ supplierId: req.query.supplierId });
    //         }
    //         const PurchaseOrders = await PurchaseOrder.findAndCountAll({ where: whereClause });
    //         return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(PurchaseOrders, null, null, StatusCodes.SUCCESS))
    //     } catch (error) {
    //         return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
    //     }
    // }

    // public getAllInvoicesForSupplier = async (req: Request, res: Response) => {
    //     try {

    //         const moment = require('moment');
    //         const supplierId = req.query.supplierId;
    //         const whereClause: any = [{ supplierId }]


    //         if (Object.keys(req.body).includes('fromDate') && Object.keys(req.body).includes('toDate') && req.body.fromDate != null && req.body.toDate != null) {
    //             const fromDate = req.body.fromDate ? moment(req.body.fromDate).startOf('day') : null;
    //             const toDate = req.body.toDate ? moment(req.body.toDate).endOf('day') : null;
    //             console.log(fromDate, toDate, '---date')
    //             const dateType = req.body.dateType || 'invoiceDate';
    //             whereClause.push({
    //                 [dateType]:
    //                 {
    //                     [Op.between]: [fromDate, toDate]

    //                 }
    //             });

    //         }

    //         if (Object.keys(req.query).includes('status') && req.query.status !== "") {
    //             whereClause.push({ status: req.query.status });
    //         }
    //         const InvoiceDetails = await Invoice.findAndCountAll({
    //             include: [
    //                 { model: PurchaseOrder, include: [{ model: Supplier }] },
    //             ],
    //             where: whereClause,
    //             order: [['id', 'DESC']]

    //         })
    //         return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(InvoiceDetails, null, null, StatusCodes.SUCCESS))
    //     } catch (error) {
    //         return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
    //     }
    // }


    public getMsme = async (req: Request, res: Response) => {

        try {
            const whereClause: any = {

            };

            if (Object.keys(req.query).includes('Msme') && (req.query.ismsme !== "")) {
                whereClause.push({ ismsme: req.query.ismsme });
            }

            const isMsme = await Supplier.findAndCountAll({ where: { ismsme: 1 } });
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(isMsme, null, null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }





    public getAllPurchaseOrders = async (req: Request, res: Response) => {
        try {
            const whereClause: any = { is_deleted: 0 };

            if (Object.keys(req.query).includes('supplierId') && (req.query.supplierId !== "")) {
                whereClause.supplierId = req.query.supplierId;
            }

            const PurchaseOrders = await PurchaseOrder.findAndCountAll({ where: whereClause });

            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(PurchaseOrders, null, null, StatusCodes.SUCCESS))

        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }


    public getAllPurchaseOrdersMonthWise = async (req: Request, res: Response) => {
        try {

            // const status = req.query.status;
            const whereClause = [];

            if (Object.keys(req.query).includes('supplierId') && (req.query.supplierId !== "")) {
                whereClause.push({ supplierId: req.query.supplierId });
            }
            whereClause.push({ status: req.query.status });

            const PurchaseOrders = await PurchaseOrder.findAll({
                attributes: [
                    [Sequelize.fn('MONTH', Sequelize.col('createdAt')), 'month'],
                    [Sequelize.fn('YEAR', Sequelize.col('createdAt')), 'year'],
                    [Sequelize.fn('COUNT', Sequelize.col('*')), 'transaction_count'],
                    [Sequelize.fn('SUM', Sequelize.col('poValue')), 'transaction_value'],
                ],
                group: [
                    Sequelize.fn('YEAR', Sequelize.col('createdAt')),
                    Sequelize.fn('MONTH', Sequelize.col('createdAt')),
                ],
                where: whereClause,
                raw: true
            }).then(results => {
                return results;
            }).catch(error => {
                console.error('Error:', error);
            });

            // const PurchaseOrders = await PurchaseOrder.findAndCountAll({ where: whereClause });
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(PurchaseOrders, null, null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }

    public getAllSuppliers = async (req: Request, res: Response) => {
        try {


            const suppliers = await Supplier.findAndCountAll({ where: { status: 'approve' } });
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(suppliers, null, null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }
    public getAllStock = async (req: Request, res: Response) => {
        try {
            const whereClause: any = { is_deleted: 0 };

            if (Object.keys(req.query).includes('supplierId') && (req.query.supplierId !== "")) {
                whereClause.id = req.query.supplierId;
            }
            const suppliers = await VendorStock.findAndCountAll({ where: whereClause });
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(suppliers, null, null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }
}