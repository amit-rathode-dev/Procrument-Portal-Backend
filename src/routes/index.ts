import { Request, Response } from 'express';
import { BaseRoute, StatusCodes, CommonHelper, PhraseConstants, } from '../shared/shared.module';
import { PurchaseOrderController } from '../controller/purchase-order.controller';
import { InvoiceController } from '../controller/invoice.controller';
import { UserController } from '../controller/user.controller';
import { SupplierController } from '../controller/supplier.controller';
import { DashboardController } from '../controller/dashboard.controller';
import { ContractController } from '../controller/contact.controller';
import { VendorStockController } from '../controller/vendor-stock.controller';
import { CategoryController } from '../controller/category.controller';
import { SubCategoryController } from '../controller/subcategory.controller';
import { SupplierChatController } from '../controller/supplierchat.controller';
import { MassCommuncationController } from '../controller/mass-communication.controller';
import { VendorMasterController } from '../controller/vendor-master.controller';
import multer from 'multer';
import dotenv from 'dotenv';
import { AuthController } from '../controller/auth.controller';

export class ApiRoute extends BaseRoute {

    private timestamp = Date.now();
    private tempDestination;
    private fileUploader: any;
    private vendorStock: VendorStockController;
    private commonHelper: CommonHelper;
    private poController: PurchaseOrderController;
    private invoiceController: InvoiceController;
    private userController: UserController;
    private supplierController: SupplierController;
    private dashboardController: DashboardController;
    private contractController: ContractController;
    private categoryController: CategoryController;
    private subcategoryController: SubCategoryController;
    private supplierChatController: SupplierChatController;
    private massCommuncationController: MassCommuncationController;
    private vendorMasterController: VendorMasterController
    public authController: AuthController;
    constructor() {
        super();
        dotenv.config();
        this.tempDestination = process.env.TEMP_PATH + '/' + this.timestamp;
        this.commonHelper = new CommonHelper();
        this.poController = new PurchaseOrderController();
        this.invoiceController = new InvoiceController();
        this.supplierController = new SupplierController();
        this.userController = new UserController();
        this.dashboardController = new DashboardController();
        this.contractController = new ContractController();
        this.vendorStock = new VendorStockController();
        this.categoryController = new CategoryController();
        this.subcategoryController = new SubCategoryController();
        this.supplierChatController = new SupplierChatController();
        this.massCommuncationController = new MassCommuncationController();
        this.vendorMasterController = new VendorMasterController();
        this.authController = new AuthController()
        this.initializeStorage();
        this.initiateRoutes();
    }

    protected initiateRoutes = () => {
        this.getRoute().get("/", (req: Request, res: Response): Response => {
            return res.status(StatusCodes.SUCCESS).json(this.commonHelper.getResponse(null, PhraseConstants.APIROUTE, null, StatusCodes.SUCCESS));
        });

        // this.getRoute().post("/add-vendor-stock", this.vendorStock.addVendorStock);
        this.getRoute().post("/update-vendor-stock", this.vendorStock.updateVendorStock);
        this.getRoute().post("/delete-vendor-stock", this.vendorStock.deleteVendorStockById);
        this.getRoute().post("/add-vendor-stock", this.fileUploader.array('attachments[]', 999), this.vendorStock.addVendorStock)

        this.getRoute().post("/add-po", this.poController.addPOs);
        this.getRoute().post("/add-po-manually", this.fileUploader.array('attachments[]', 999),this.poController.addPoManually)
        this.getRoute().post("/add-suppliers", this.supplierController.addSuppliers);
        this.getRoute().post("/add-supplier-individually", this.fileUploader.array('attachments[]', 999), this.supplierController.addSupplierIndividually)
        this.getRoute().post("/add-vendor-individually", this.vendorMasterController.addVendorIndividually)
        this.getRoute().post("/add-invoice", this.fileUploader.array('attachments[]', 999), this.invoiceController.addInvoice)
        this.getRoute().post("/update-invoice", this.invoiceController.updateInvoice)
        this.getRoute().post("/add-user", this.userController.addUser)
        this.getRoute().post("/bulk-upload-invoices", this.fileUploader.array('attachments[]', 999), this.invoiceController.addBulkInvoices)
        this.getRoute().post('/delete-pos', this.poController.deletePoById)
        this.getRoute().post('/delete-supplier', this.supplierController.deleteSupplierById)
        this.getRoute().post('/Invite-vendor', this.supplierController.InviteVendor)
        this.getRoute().post('/reset-password', this.authController.resetpassword)
        this.getRoute().post('/Invite-super-admin-vendor', this.vendorMasterController.InviteSuperAdminVendor)
        this.getRoute().post('/request-for-stock-enquary', this.poController.requestForDeliveryStatus)
        this.getRoute().post('/request-for', this.vendorStock.requestForstockenqury)
        this.getRoute().post('/chatemail', this.supplierChatController.mailchat)


        this.getRoute().post('/add-contract', this.fileUploader.array('attachments[]', 999), this.contractController.addContract)
        this.getRoute().post('/delete-contract', this.contractController.deleteContractById)
        this.getRoute().post('/get-msme', this.dashboardController.getMsme)
        this.getRoute().post('/add-category', this.categoryController.addCategory)
        this.getRoute().post('/add-subCategory', this.subcategoryController.addSubCategory)
        this.getRoute().post('/update-Category', this.categoryController.UpdateCategory)
        this.getRoute().post('/update-subCategory', this.subcategoryController.UpdateSubCategory)
        this.getRoute().post('/delete-Category', this.categoryController.deleteCategory)
        this.getRoute().post('/delete-subCategory', this.subcategoryController.deleteSubCategory)
        this.getRoute().post('/bulkfor_stock', this.vendorStock.bulkUploadstock)
        this.getRoute().post('/update-delivery-status', this.poController.updateDeliveryStatus)
        this.getRoute().post('/supplier-bulk',this.supplierController.classificationBulkUpload)
        // this.getRoute().post("/get-invoices-for-supplier-dashboard",this.dashboardController.getAllInvoicesForSupplier)

        this.getRoute().get('/delivery-status-log', this.poController.getDeliveryLogStatuscount)

        this.getRoute().get("/get-by-delivery", this.poController.pos)
        this.getRoute().get('/approveSupplier', this.supplierController.approveSupplier)
        this.getRoute().get('/rejectSupplier', this.supplierController.rejectSupplier)

        this.getRoute().get("/get-vendor-stock", this.vendorStock.getAllVendorStock)
        this.getRoute().get("/get-pos", this.poController.getAllPOs)
        this.getRoute().get("/get-po-by-id", this.poController.getPOById)
        this.getRoute().get("/get-invoices", this.invoiceController.getAllInvoices)
        this.getRoute().get("/get-suppliers", this.supplierController.getAllSuppliers)
        this.getRoute().get("/get-invoice-by-id", this.invoiceController.getInvoicById)
        this.getRoute().get("/download-invoice-document", this.invoiceController.downloadInvoiceDocument)
        this.getRoute().get("/download-invoice-document-all", this.invoiceController.downloadMultipleDocuments)
        this.getRoute().get("/get-invoices-total", this.invoiceController.getAllInvoicesTotalValue)
        this.getRoute().get("/get-supplier-by-id", this.supplierController.getSupplierById)
        this.getRoute().get("/download-Supplier-document", this.supplierController.downloadSupplierDocument)
        this.getRoute().get("/delete-Supplier-document", this.supplierController.deleteSupplierDocument)
        this.getRoute().get("/get-all-contracts", this.contractController.getAllContracts)
        this.getRoute().get('/get-contract-by-id', this.contractController.getContractById)
        this.getRoute().get("/download-contract-document", this.contractController.downloadContractDocument)
        this.getRoute().get("/get-stock-by-id", this.vendorStock.getStockById)
        this.getRoute().get("/get-all-categories", this.categoryController.getAllCategories)
        this.getRoute().get("/get-all-subCategories", this.subcategoryController.getAllSubCategories)
        this.getRoute().get("/get-supplier-for-dropdown",this.supplierController.getAllSuppliersForDropdown)





        // DASHBOARD ROUTES
        this.getRoute().get("/get-all-invoices-dash", this.dashboardController.getAllInvoices)
         this.getRoute().get("/get-all-invoicesdue",this.dashboardController.getAllDueInvoices)
        this.getRoute().get("/get-all-suppliers-dash", this.dashboardController.getAllSuppliers)
        this.getRoute().get("/get-all-purchase-orders-dash", this.dashboardController.getAllPurchaseOrders)
        this.getRoute().get("/get-all-purchase-orders-month-wise-dash", this.dashboardController.getAllPurchaseOrdersMonthWise)
        this.getRoute().get("/get-all-stock-dash", this.dashboardController.getAllStock)

        // MASS COMMUNICATION ROUTES

        this.getRoute().post('/send-mass-mail', this.massCommuncationController.sendMassMail)






        // approve supplier
        // this.getRoute().get("/get-approve-supplier",this.supplierController.approveSupplier)

    }

    private initializeStorage() {
        const store = multer.diskStorage({
            destination: (req, file, cb) => {
                this.commonHelper.createDirectory(process.env.TEMP_PATH, this.timestamp);
                cb(null, this.tempDestination);
            },
            filename: (req, file, cb) => {
                cb(null, file.originalname.replace(/ /g, '_'));
            }
        });
        this.fileUploader = multer({ storage: store });
    }
}