import { Customer, CustomerRepository } from "../../domain/Customer";
import { CustomerModel, CustomerDoc } from "./CustomerModel";

export class MongoCustomerRepository implements CustomerRepository {
    private mapToDomain(doc: CustomerDoc | null): Customer | null {
        if (!doc) return null;
        return {
            id: doc._id!.toString(),
            firstName: doc.firstName,
            lastName: doc.lastName,
            email: doc.email,
            phone: doc.phone,
            address: doc.address,
            availableCredit: doc.availableCredit,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        } as Customer;
    }


    async create(data: Customer): Promise<Customer> {

        const newCustomer = new CustomerModel({
            ...data,
            availableCredit: 0
        })

        const saveCustomer = await newCustomer.save();

        return this.mapToDomain(saveCustomer) as Customer;
    }

    async findById(id: string): Promise<Customer | null> {
        const customer = await CustomerModel.findById(id);
        return this.mapToDomain(customer);
    }

    async findByEmail(email: string): Promise<Customer | null> {
        const customer = await CustomerModel.findOne({ email });
        return this.mapToDomain(customer);
    }

    async findAll(): Promise<Customer[]> {
        const customers = await CustomerModel.find({});
        return customers.map(this.mapToDomain) as Customer[];
    }

    async findAllOrderByCredit(): Promise<Customer[]> {
        const customers = await CustomerModel.find().sort({ availableCredit: -1 })
        return customers.map(this.mapToDomain) as Customer[];
    }

    async addCredit(id: string, amount: number): Promise<Customer | null> {
        const updatedDoc = await CustomerModel.findByIdAndUpdate(id,
            {
                $inc: { availableCredit: amount }
            },
            {
                new: true
            }
        );
        return this.mapToDomain(updatedDoc);
    }

    async update(id: string, data: Partial<Customer>): Promise<Customer | null> {
        const updateDoc = await CustomerModel.findByIdAndUpdate(id,
            { $set: data },
            { new: true, runValidators: true }
        );
        return this.mapToDomain(updateDoc)
    }

    async delete(id: string): Promise<boolean> {
        const deleteDoc = await CustomerModel.findByIdAndDelete(id);
        return !!deleteDoc;
    }

}
