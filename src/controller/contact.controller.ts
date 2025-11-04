// import { Op } from 'sequelize';
import { Request, Response, CommonHelper, StatusCodes,Document,Contract } from '../shared/shared.module';



export class ContractController {
    private commonHelper: CommonHelper;
    // private emailHelper: EmailSender;
    constructor() {
        this.commonHelper = new CommonHelper();
     //   this.emailHelper = new EmailSender();
    }



    public addContract = async (req: Request, res: Response) => {
        try {
            const incomingData = JSON.parse(req.body.data);
            const date = new Date();
            const files: any = req.files;

            const {
                supplierName,
                typeOfContract,
                description,
                startDate,
                endDate,

            } = incomingData;

            if (incomingData) {
                const ContractDetails = await Contract.create({
                    supplierName,typeOfContract,description,startDate,endDate,createdAt:date,updatedAt:date
                });


                this.commonHelper.createDirectory(`./public/permanent/`, ContractDetails.id);
                if (files) {
                    files.map(async file => {
                        await Document.create({ contractId: ContractDetails.id, documentType: 'Document', documentName: file.filename, documentPath: `./public/permanent/${ContractDetails.id}/` + file.filename });
                        this.commonHelper.move(`${file.destination}/${file.filename}`, `./public/permanent/${ContractDetails.id}/` + file.filename);
                    });
                }

                //  await this.emailHelper.sendEmail('', '', 'CONTRACT HAS BEEN CREATED', './public/templates/supplier-submitted.template.html', );

                return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'Contract Created Successfully', null, StatusCodes.SUCCESS))
            }
        }
        catch (error) {
            console.log(error,"error")
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }

    }


    public getAllContracts = async (req: Request, res: Response) => {
        try {
            const page = isNaN(parseInt(req.query.page as string, 10)) ? 1 : parseInt(req.query.page as string, 10);
            const pageSize = isNaN(parseInt(req.query.pageSize as string, 10)) ? 10 : parseInt(req.query.pageSize as string, 10);
            const offset = (page - 1) * pageSize;
            const whereClause:any = [{is_deleted:0}];
            if (Object.keys(req.query).includes('typeOfContract') ) {
                whereClause.push({ typeOfContract: req.query.typeOfContract });
            }
            if (Object.keys(req.query).includes('startDate')) {
                whereClause.push({startDate: req.query.startDate});
            }
            if (Object.keys(req.query).includes('endDate')) {
                whereClause.push({endDate: req.query.endDate});
            }

            const contracts = await Contract.findAndCountAll({
                offset,
                limit: pageSize,
                where: whereClause,
                order: [['id', 'DESC']]
            });

            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse({ rows: contracts, count: contracts.count }, null, null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }




    public deleteContractById = async (req: Request, res: Response) => {
        try {
            const contractId = req.query.contractId;

            const contractDetails = await Contract.update({is_deleted: 1}, {where: { id: contractId }})
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(contractDetails, 'Contract Deleted Successfully', null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }






    public getContractById =async (req:Request,res:Response) =>{
        try {

            const contractId = req.query.contractId;

            const contract = await Contract.findOne({
                include: [

                    {
                        model: Document ,separate:true
                    }

                ],
                where:{
                    id: contractId
                },

            });
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse({ rows: contract}, null, null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }


    public downloadContractDocument = async (req: Request, res: Response) => {
        try {
            const downloadPath = "" + req.query.path;
            return res.download(downloadPath);
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }

}