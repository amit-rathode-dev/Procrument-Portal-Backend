import { Request, Response, CommonHelper, StatusCodes,Category } from '../shared/shared.module';


export class CategoryController {

    private commonHelper: CommonHelper;
    // private emailHelper: EmailSender;
    constructor() {
        this.commonHelper = new CommonHelper();
     //   this.emailHelper = new EmailSender();
    }

    public addCategory = async (req: Request, res: Response) => {
        try {
            const incomingData = req.body;
            const date = new Date();
            const {
              category,
            } = incomingData;

            if (incomingData) {
                 await Category.create({
                    category,createdAt:date,updatedAt:date
                });
                return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'Category Created Successfully', null, StatusCodes.SUCCESS))
            }
        }
        catch (error) {
            console.log(error,"error")
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }

    }

    public UpdateCategory = async (req: Request, res: Response) => {
        try {
            const incomingData = req.body;
            const categoryId = req.query.categoryId
            const date = new Date();

            const {
              category,
            } = incomingData;

            if (incomingData) {
                 await Category.create({
                    category,createdAt:date,updatedAt:date,

                    where:{
                        id: categoryId
                    },
                });
                return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, 'Category Created Successfully', null, StatusCodes.SUCCESS))
            }
        }
        catch (error) {
            console.log(error,"error")
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }

    }


    public deleteCategory = async (req: Request, res: Response) => {
        try {
            console.log(req.query,"req.query--------------------");

          const CategoryId = req.query.CategoryId;
          console.log(CategoryId, "CategoryId");

          const categoryDetails = await Category.update({ is_deleted: 1 }, { where: { id: CategoryId }  }).catch;

          return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(categoryDetails, 'Cetegory Deleted Successfully', null, StatusCodes.SUCCESS));
        } catch (error) {
          return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR));
        }
      }

    public getAllCategories = async (req: Request, res: Response) => {
        try {
            const page = isNaN(parseInt(req.query.page as string, 10)) ? 1 : parseInt(req.query.page as string, 10);
            const pageSize = isNaN(parseInt(req.query.pageSize as string, 10)) ? 10 : parseInt(req.query.pageSize as string, 10);
            const offset = (page - 1) * pageSize;
            const whereClause:any = [{is_deleted:0}];
            // if (Object.keys(req.query).includes('supplierName') && req.query.supplierName !== "") {
            //     whereClause.push({ name: { [Op.like]: `%${req.query.supplierName}%` } });
            // }

            const categories = await Category.findAndCountAll({
                offset,
                limit: pageSize,
                where: whereClause,
                order: [['id', 'DESC']]
            });

            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse({rows: categories, count: categories.count}, null, null, StatusCodes.SUCCESS))
        } catch (error) {
            return res.status(StatusCodes.SERVERERROR).json(this.commonHelper.getResponse(null, null, error.message, StatusCodes.SERVERERROR))
        }
    }







}