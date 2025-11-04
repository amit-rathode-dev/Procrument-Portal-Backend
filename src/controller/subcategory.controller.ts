
import { Request, Response, CommonHelper, StatusCodes,Subcategory } from '../shared/shared.module';


export class SubCategoryController {

    private commonHelper: CommonHelper;

    // private emailHelper: EmailSender;
    constructor() {
        this.commonHelper = new CommonHelper();
     //   this.emailHelper = new EmailSender();
    }

    public addSubCategory = async (req: Request, res: Response) => {
        try {
            const incomingData = req.body;
            const date = new Date();
            const {
              category,
              subCategory
            } = incomingData;
            console.log(incomingData)
            if (incomingData) {
                 await Subcategory.create({
                    category,subCategory,createdAt:date,updatedAt:date
                });
                return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'SubContract Created Successfully', null, StatusCodes.SUCCESS))
            }
        }
        catch (error) {
            console.log(error,"error")
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }

    }

    public UpdateSubCategory = async (req: Request, res: Response) => {
        try {
            const incomingData = req.body;
            const SubcategoryId = req.query.SubcategoryId
            const date = new Date();

            const {
              category,
            } = incomingData;

            if (incomingData) {
                 await Subcategory.create({
                    category,createdAt:date,updatedAt:date,

                    where:{
                        id: SubcategoryId
                    },
                });
                return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'Contract Created Successfully', null, StatusCodes.SUCCESS))
            }
        }
        catch (error) {
            console.log(error,"error")
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }

    }

    public deleteSubCategory = async (req: Request, res: Response) => {
        try {
            const SubcategoryId = req.query.SubcategoryId
            console.log('lets check what we got input from subcategoryID',SubcategoryId);
            // const contractDetails ="";

                 const contractDetails = await Subcategory.destroy( {where: { id: SubcategoryId }})

             console.log('lets check what we got input from subcategoryID',contractDetails.is_deleted);
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(contractDetails, 'SubCategoy Deleted Successfully', null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }






    public getAllSubCategories = async (req: Request, res: Response) => {
        try {
            const page = isNaN(parseInt(req.query.page as string, 10)) ? 1 : parseInt(req.query.page as string, 10);
            const pageSize = isNaN(parseInt(req.query.pageSize as string, 10)) ? 10 : parseInt(req.query.pageSize as string, 10);
            const offset = (page - 1) * pageSize;
            const whereClause:any = [{is_deleted:0}];
            // if (Object.keys(req.query).includes('supplierName') && req.query.supplierName !== "") {
            //     whereClause.push({ name: { [Op.like]: `%${req.query.supplierName}%` } });
            // }

            const subCategories = await Subcategory.findAndCountAll({
                offset,
                limit: pageSize,
                where: whereClause,
                order: [['id', 'DESC']]
            });

            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse({ rows: subCategories, count: subCategories.count }, null, null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }



}