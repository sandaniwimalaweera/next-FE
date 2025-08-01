import { Injectable, Signal, signal } from "@angular/core";
import { DataModel } from "../model/dataModel.enum";

@Injectable({
    providedIn: 'root'
})

export class DataModelStoreService {
    private dataModelType = signal<DataModel>(DataModel.DESIGN);
    
    getDataModelType(): Signal<DataModel> {
        return this.dataModelType.asReadonly();
    }

    setDataModelType(type: DataModel): void {
        this.dataModelType.set(type);
    }
}