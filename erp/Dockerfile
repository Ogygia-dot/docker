# ----------------------------------------------------
# 1-Bosqich: Loyihani build qilish (Kompilyatsiya)
# ----------------------------------------------------
FROM eclipse-temurin:17-jdk-alpine AS builder
WORKDIR /app

# Gradle wrapper va konfiguratsiya fayllarini ko'chiramiz
COPY gradlew .
COPY gradle gradle
COPY build.gradle .
# Agar sizda settings.gradle bo'lsa, uni ham qo'shishingiz mumkin: COPY settings.gradle .

# Manba kodini ko'chiramiz
COPY src src

# gradlew fayliga ishga tushirish ruxsatini beramiz va .jar faylni build qilamiz
RUN chmod +x ./gradlew
RUN ./gradlew clean build -x test

# ----------------------------------------------------
# 2-Bosqich: Dasturni ishga tushirish (Run)
# ----------------------------------------------------
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Birinchi bosqichdan faqatgina tayyor .jar faylini olamiz
COPY --from=builder /app/build/libs/*.jar app.jar

# Spring Boot uchun standart portni ochamiz
EXPOSE 8080

# Dasturni ishga tushiramiz
ENTRYPOINT ["java", "-jar", "app.jar"]