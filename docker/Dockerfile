FROM eclipse-temurin:22-jdk-alpine

RUN adduser -D -u 1001 sandboxuser
WORKDIR /sandbox
RUN chown sandboxuser:sandboxuser /sandbox

USER sandboxuser
