import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from "@nestjs/common";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";

export interface Response<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, Response<T>> {
  intercept(
    context: ExecutionContext,
    next: CallHandler
  ): Observable<Response<T>> {
    return next.handle().pipe(
      map((data) => {
        if (data && typeof data === "object" && "success" in data) {
          return data;
        }

        if (
          data &&
          typeof data === "object" &&
          "items" in data &&
          "meta" in data
        ) {
          return {
            success: true,
            message: "Request successful",
            data: data.items,
            meta: data.meta,
          };
        }

        return {
          success: true,
          message: "Request successful",
          data: data || null,
        };
      })
    );
  }
}
