
import { Op } from 'sequelize';
import { Request, Response, CommonHelper, StatusCodes, VendorStock, EmailSender, Supplier } from '../shared/shared.module';


export class VendorStockController {
    private commonHelper: CommonHelper;
    private emailHelper: EmailSender;
    constructor() {
        this.commonHelper = new CommonHelper();
        this.emailHelper = new EmailSender();
    }

    public deleteVendorStockById = async (req: Request, res: Response) => {
        try {
            const vendorId = req.query.vendorStockId;
            console.log(vendorId,"vendorID is comming")
            const contractDetails = await VendorStock.update({ is_deleted: 1 }, { where: { id: vendorId } }).catch(error => { console.log(error) })
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(contractDetails, 'Stock Deleted Successfully', null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }



    public updateVendorStock = async (req: Request, res: Response) => {
        try {
            const incomingData = req.body;
            const {
                uuid, vendorId, subCategory, category, itemName, itemCode, price, currency, startDate, validTillDate, stockQuantity, desc, manufacturer, model, make, createdAt, updatedAt } = incomingData


            const vendorStockDetails = await VendorStock.update({
                uuid, vendorId, subCategory, category, itemName, itemCode, price, currency, startDate, validTillDate, stockQuantity, desc, manufacturer, model, make, createdAt, updatedAt
            }, {
                // where: { supplierId: vendorId }
            });
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(vendorStockDetails, 'SUCCESS', null, StatusCodes.SUCCESS))
        }
        catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(error, null, error.message, StatusCodes.SERVERERROR))
        }
    }

    public addVendorStock = async (req: Request, res: Response) => {
        try {

            const incomingData = JSON.parse(req.body.data);
            console.log(incomingData, "incomingData")
            const userType = JSON.parse(req.body.userType);
            const {
                // files = req.file,

                supplierName,
                supplierId,
                uuid,
                itemName,
                itemCode,
                price,
                currency,
                category,
                subCategory,
                startDate,
                validTillDate,
                stockQuantity,
                desc,
                manufacturer,
                model,
                make,
                createdAt,
                updatedAt
            } = incomingData;

            const vendorStockDetails = await VendorStock.update({
                uuid,
                vendorId: supplierId,
                supplierName,
                itemName,
                itemCode,
                price,
                currency,
                category,
                subCategory,
                startDate,
                validTillDate,
                stockQuantity,
                desc,
                manufacturer,
                model,
                make,
                addedby: userType,
                createdAt,
                updatedAt

            });
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(vendorStockDetails, 'SUCCESS', null, StatusCodes.SUCCESS));
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(error, null, error.message, StatusCodes.SERVERERROR));
        }
    };


    public getAllVendorStock = async (req: Request, res: Response) => {
        try {
            const page = isNaN(parseInt(req.query.page as string, 10)) ? 1 : parseInt(req.query.page as string, 10);
            const pageSize = isNaN(parseInt(req.query.pageSize as string, 10)) ? 10 : parseInt(req.query.pageSize as string, 10);
            const offset = (page - 1) * pageSize;

            const whereClause: any = [{ is_deleted: 0 }];
            if (Object.keys(req.query).includes('itemName') && req.query.itemName !== "") {
                whereClause.push({ itemName: { [Op.like]: `%${req.query.itemName}%` } });
            }


            if (Object.keys(req.query).includes('itemCode') && req.query.itemCode !== "") {
                whereClause.push({ itemCode: { [Op.like]: `%${req.query.itemCode}%` } });
            }

            if (Object.keys(req.query).includes('manufacturer') && req.query.manufacturer !== "") {
                whereClause.push({ manufacturer: { [Op.like]: `%${req.query.manufacturer}%` } });
            }
            if (Object.keys(req.query).includes('make') && req.query.make !== "") {
                whereClause.push({ make: { [Op.like]: `%${req.query.make}%` } });
            }
            if (Object.keys(req.query).includes('supplierName') && req.query.supplierName !== "") {
                whereClause.push({ supplierName: { [Op.like]: `%${req.query.supplierName}%` } });
            }



            if (Object.keys(req.query).includes('validTillDate')) {
                whereClause.push({ validTillDate: req.query.validTillDate });
            }
            const vendorStockDetails = await VendorStock.findAndCountAll({
                // include: [{ model: VendorStock, where: whereClause }],
                offset,
                limit: pageSize,
                where: whereClause,
                order: [['id', 'DESC']]
            });
            const SAvendorStockDetail = await VendorStock.findAndCountAll({
                // include: [{ model: VendorStock, where: whereClause }],
                offset,
                limit: pageSize,
                where: [{ addedby: "3" }],
                order: [['id', 'DESC']]
            });
            const responseData = {
                vendorStockDetails,
                SAvendorStockDetail
            };

            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(responseData, 'SUCCESS', null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }



    public bulkUploadstock = async (req: Request, res: Response) => {
        try {
            const incomingData = req.body;
            if (incomingData.length > 0) {
                for (const item of incomingData) {
                    let VendorsStock = await VendorStock.findOne({ where: { supplierName: item.supplierName }, raw: true });

                    const {

                        supplierId, subcategory, category, supplierName, Itemname, Itemcode, price, currency, validity, quantity, desc, manufacturer, make, model } = item;


                    if (!VendorsStock) {
                        VendorsStock = await VendorStock.create({

                            supplierId,  subcategory, category, supplierName, Itemname, Itemcode, price, currency, validity, quantity, desc, manufacturer, make, model
                        }, { raw: true });


                    } else {
                        // const authDetails = await Auth.findOne({ where: { accountId: supplierDetails.id, accountType: 2 }, raw: true });
                        // password = authDetails.password;
                    }
                    // item = { ...item, supplierId: supplierDetails.id }
                    // const poDetails = await Supplier.create(item);
                    // this.commonHelper.createDirectory('./public/permanent', poDetails.id);
                    // this.emailHelper.sendEmail(item.supplierName, item.supplierEmail, 'Purchase Order Issued', './public/templates/po-issued.template.html', { supplierName: item.supplierName, poNo: item.poNo, poValue: item.poValue, username: item.supplierEmail, password });
                }
                return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'Stock CREATED', null, StatusCodes.SUCCESS))
            } else {
                return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'NO DATA', null, StatusCodes.SUCCESS))
            }
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }



    public getStockById = async (req: Request, res: Response) => {
        try {

            const ItemId = req.query.ItemId;

            const Stock = await VendorStock.findOne({

                where: {
                    id: ItemId
                },

            });
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse({ rows: Stock }, null, null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }



    public requestForstockenqury = async (req: Request, res: Response) => {
        try {
            const incomingData = req.body;

            console.log(incomingData, "wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww");

            if (incomingData) {
                const data = await Supplier.findOne({ where: { id: incomingData.ItemData.vendorId }, attributes: ['emailid'], raw: true });

                if (data) {
                    await this.emailHelper.sendCustomEmail(incomingData.supplierName, data.emailid, 'Request To Stock Enqury  ', incomingData.mailContent, { name: incomingData.supplierName, itemCode: incomingData.itemCode, price: incomingData.price, emailid: data.emailid });
                    console.log("Email sent successfully");
                    return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'Mail Submitted', null, StatusCodes.SUCCESS));
                } else {
                    return res.status(StatusCodes.NOTFOUND).json(this.commonHelper.getResponse(null, 'Supplier not found', null, StatusCodes.NOTFOUND));
                }
            } else {
                return res.status(StatusCodes.BADREQUEST).json(this.commonHelper.getResponse(null, 'NO DATA', null, StatusCodes.BADREQUEST));
            }
        } catch (error) {
            console.error("Error:", error);
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR));
        }
    }

}