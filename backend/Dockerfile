FROM golang:1.21-alpine AS build
WORKDIR /app
COPY . /app/backend
RUN cd /app/backend && go build -o /app/server main.go

FROM alpine:3.19
WORKDIR /app
COPY --from=build /app/server /app/server
ENV DATA_DIR=/data
EXPOSE 8080
CMD ["/app/server"]