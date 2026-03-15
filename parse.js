const fs = require('fs');

const rawData = `
1
Bài 1: 你 (nǐ - bạn), 好 (hǎo - tốt), 您 (nín - ngài), 你们 (nǐmen - các bạn), 对不起 (duìbuqǐ - xin lỗi), 没关系 (méi guānxi - không sao).

Bài 2: 谢谢 (xièxie - cảm ơn), 不 (bù - không), 不客气 (bú kèqi - đừng khách sáo), 再见 (zàijiàn - tạm biệt).

Bài 3: 叫 (jiào - gọi/tên là), 什么 (shénme - cái gì), 名字 (míngzi - tên), 我 (wǒ - tôi), 是 (shì - là), 老师 (lǎoshī - giáo viên), 吗 (ma - không), 学生 (xuésheng - học sinh), 人 (rén - người).

Bài 4: 她 (tā - cô ấy), 谁 (shéi - ai), 的 (de - của), 汉语 (Hànyǔ - tiếng Trung), 哪 (nǎ - nào), 国 (guó - quốc gia), 呢 (ne - nhỉ/nhé), 他 (tā - anh ấy), 同学 (tóngxué - bạn học), 朋友 (péngyou - bạn bè).

Bài 5: 家 (jiā - nhà), 有 (yǒu - có), 口 (kǒu - nhân khẩu), 女儿 (nǚ'ér - con gái), 几 (jǐ - mấy), 岁 (suì - tuổi), 了 (le - rồi), 今年 (jīnnián - năm nay), 多 (duō - bao nhiêu/nhiều), 大 (dà - lớn/tuổi).

Bài 6: 会 (huì - biết), 说 (shuō - nói), 妈妈 (māma - mẹ), 菜 (cài - món ăn), 很 (hěn - rất), 好吃 (hǎochī - ngon), 做 (zuò - làm/nấu), 写 (xiě - viết), 汉字 (Hànzì - chữ Hán), 字 (zì - chữ), 怎么 (zěnme - thế nào), 读 (dú - đọc).

Bài 7: 请 (qǐng - mời/xin), 问 (wèn - hỏi), 今天 (jīntiān - hôm nay), 号 (hào - ngày), 月 (yuè - tháng), 星期 (xīngqī - thứ/tuần), 昨天 (zuótiān - hôm qua), 明天 (míngtiān - ngày mai), 去 (qù - đi), 学校 (xuéxiào - trường học), 看 (kàn - nhìn/xem), 书 (shū - sách).

Bài 8: 想 (xiǎng - muốn/nhớ), 喝 (hē - uống), 茶 (chá - trà), 吃 (chī - ăn), 米饭 (mǐfàn - cơm), 下午 (xiàwǔ - buổi chiều), 商店 (shāngdiàn - cửa hàng), 买 (mǎi - mua), 个 (gè - cái/chiếc), 杯子 (bēizi - cốc/ly), 这 (zhè - đây), 多少 (duōshao - bao nhiêu), 钱 (qián - tiền), 块 (kuài - đồng), 那 (nà - kia/đó).

Bài 9: 小 (xiǎo - nhỏ), 猫 (māo - mèo), 在 (zài - ở), 那儿 (nàr - chỗ kia), 狗 (gǒu - chó), 椅子 (yǐzi - ghế), 下面 (xiàmiàn - phía dưới), 哪儿 (nǎr - ở đâu), 工作 (gōngzuò - làm việc/công việc), 儿子 (érzi - con trai), 医院 (yīyuàn - bệnh viện), 医生 (yīshēng - bác sĩ), 爸爸 (bàba - bố).

Bài 10: 桌子 (zhuōzi - cái bàn), 上 (shàng - trên), 电脑 (diànnǎo - máy tính), 和 (hé - và), 本 (běn - quyển/cuốn), 里 (lǐ - trong), 前面 (qiánmiàn - phía trước), 后面 (hòumiàn - phía sau), 这儿 (zhèr - ở đây), 没有 (méiyǒu - không có), 能 (néng - có thể), 坐 (zuò - ngồi).

Bài 11: 现在 (xiànzài - bây giờ), 点 (diǎn - giờ), 分 (fēn - phút), 中午 (zhōngwǔ - buổi trưa), 吃饭 (chī fàn - ăn cơm), 时候 (shíhou - lúc/khi), 回 (huí - về), 我们 (wǒmen - chúng tôi), 电影 (diànyǐng - phim), 住 (zhù - ở), 前 (qián - trước).

Bài 12: 天气 (tiānqì - thời tiết), 怎么样 (zěnmeyàng - như thế nào), 太 (tài - quá/lắm), 热 (rè - nóng), 冷 (lěng - lạnh), 下雨 (xià yǔ - có mưa), 水 (shuǐ - nước), 小姐 (xiǎojiě - cô/tiểu thư), 来 (lái - đến), 身体 (shēntǐ - cơ thể), 爱 (ài - yêu/thích), 些 (xiē - một số), 水果 (shuǐguǒ - hoa quả).

Bài 13: 喂 (wèi - a lô), 也 (yě - cũng), 学习 (xuéxí - học), 上午 (shàngwǔ - buổi sáng), 睡觉 (shuìjiào - ngủ), 电视 (diànshì - tivi), 喜欢 (xǐhuan - thích), 给 (gěi - cho), 打电话 (dǎ diànhuà - gọi điện), 吧 (ba - nhé/đi).

Bài 14: 东西 (dōngxi - đồ vật), 一点儿 (yìdiǎnr - một chút), 苹果 (píngguǒ - táo), 看见 (kànjiàn - nhìn thấy), 先生 (xiānsheng - ông/ngài), 开 (kāi - mở/lái), 车 (chē - xe), 回来 (huílái - trở về), 分钟 (fēnzhōng - phút), 后 (hòu - sau), 衣服 (yīfu - quần áo), 漂亮 (piàoliang - đẹp), 啊 (a - a/chà), 少 (shǎo - ít), 这些 (zhèxiē - những... này), 都 (dōu - đều).

Bài 15: 认识 (rènshi - quen biết), 年 (nián - năm), 大学 (dàxué - đại học), 饭店 (fàndiàn - khách sạn/nhà hàng), 出租车 (chūzūchē - taxi), 一起 (yìqǐ - cùng nhau), 高兴 (gāoxìng - vui vẻ), 听 (tīng - nghe), 飞机 (fēijī - máy bay).

2
Bài 1: 旅游 (lǚyóu - du lịch), 觉得 (juéde - cảm thấy), 最 (zuì - nhất), 为什么 (wèishénme - tại sao), 也 (yě - cũng), 运动 (yùndòng - thể thao), 踢足球 (tī zúqiú - đá bóng), 一起 (yìqǐ - cùng nhau), 要 (yào - muốn/cần), 新 (xīn - mới), 它 (tā - nó), 眼睛 (yǎnjing - mắt).

Bài 2: 生病 (shēngbìng - ốm), 每 (měi - mỗi), 早上 (zǎoshang - buổi sáng), 跑步 (pǎobù - chạy bộ), 起床 (qǐchuáng - ngủ dậy), 药 (yào - thuốc), 身体 (shēntǐ - cơ thể), 出院 (chūyuàn - xuất viện), 高 (gāo - cao), 米 (mǐ - mét), 知道 (zhīdào - biết), 休息 (xiūxi - nghỉ ngơi), 忙 (máng - bận), 时间 (shíjiān - thời gian).

Bài 3: 手表 (shǒubiǎo - đồng hồ), 千 (qiān - nghìn), 报纸 (bàozhǐ - báo), 送 (sòng - tặng/đưa), 一下 (yíxià - một chút), 牛奶 (niúnǎi - sữa bò), 房间 (fángjiān - phòng), 丈夫 (zhàngfu - chồng), 旁边 (pángbiān - bên cạnh), 真 (zhēn - thật sự), 粉色 (fěnsè - màu hồng), 颜色 (yánsè - màu sắc), 左边 (zuǒbian - bên trái), 红色 (hóngsè - màu đỏ).

Bài 4: 生日 (shēngrì - sinh nhật), 快乐 (kuàilè - vui vẻ), 给 (gěi - cho), 接 (jiē - đón/nhận), 晚上 (wǎnshang - buổi tối), 问 (wèn - hỏi), 非常 (fēicháng - vô cùng), 开始 (kāishǐ - bắt đầu), 已经 (yǐjīng - đã), 长 (cháng - dài), 两 (liǎng - hai), 帮 (bāng - giúp), 介绍 (jièshào - giới thiệu).

Bài 5: 外面 (wàimiàn - bên ngoài), 准备 (zhǔnbèi - chuẩn bị), 就 (jiù - liền/thì), 鱼 (yú - cá), 吧 (ba - nhé/đi), 件 (jiàn - chiếc/kiện), 还 (hái - vẫn), 可以 (kěyǐ - có thể), 不错 (búcuò - không tồi), 考试 (kǎoshì - thi), 咖啡 (kāfēi - cà phê), 对 (duì - đối với/đúng), 以后 (yǐhòu - sau này).

Bài 6: 门 (mén - cửa), 外 (wài - ngoài), 自行车 (zìxíngchē - xe đạp), 羊肉 (yángròu - thịt cừu), 好吃 (hǎochī - ngon), 面条 (miàntiáo - mì sợi), 打篮球 (dǎ lánqiú - chơi bóng rổ), 因为 (yīnwèi - bởi vì), 所以 (suǒyǐ - cho nên), 游泳 (yóuyǒng - bơi), 经常 (jīngcháng - thường xuyên), 公斤 (gōngjīn - kilogram), 姐姐 (jiějie - chị gái).

Bài 7: 教室 (jiàoshì - phòng học), 机场 (jīchǎng - sân bay), 路 (lù - đường), 离 (lí - cách), 公司 (gōngsī - công ty), 远 (yuǎn - xa), 公共汽车 (gōnggòng qìchē - xe buýt), 小时 (xiǎoshí - giờ/tiếng), 慢 (màn - chậm), 快 (kuài - nhanh), 过 (guò - qua), 走 (zǒu - đi bộ), 到 (dào - đến).

Bài 8: 再 (zài - lại/nữa), 让 (ràng - để/bảo), 告诉 (gàosu - nói với), 等 (děng - đợi), 找 (zhǎo - tìm), 事情 (shìqing - sự việc), 服务员 (fúwùyuán - phục vụ), 白 (bái - trắng), 黑 (hēi - đen), 贵 (guì - đắt).

Bài 9: 错 (cuò - sai), 从 (cóng - từ), 跳舞 (tiàowǔ - khiêu vũ), 第一 (dì yī - thứ nhất), 希望 (xīwàng - hy vọng), 问题 (wèntí - vấn đề), 欢迎 (huānyíng - hoan nghênh), 上班 (shàngbān - đi làm), 懂 (dǒng - hiểu), 完 (wán - xong), 题 (tí - câu hỏi/đề).

Bài 10: 课 (kè - bài học), 帮助 (bāngzhù - giúp đỡ), 别 (bié - đừng), 哥哥 (gēge - anh trai), 鸡蛋 (jīdàn - trứng gà), 西瓜 (xīguā - dưa hấu), 正在 (zhèngzài - đang), 手机 (shǒujī - điện thoại), 洗 (xǐ - rửa/giặt).

Bài 11: 唱歌 (chànggē - hát), 男 (nán - nam), 女 (nǚ - nữ), 孩子 (háizi - đứa trẻ), 右边 (yòubian - bên phải), 比 (bǐ - so với), 便宜 (piányi - rẻ), 说话 (shuōhuà - nói chuyện), 可能 (kěnéng - có thể), 去年 (qùnián - năm ngoái), 姓 (xìng - họ).

Bài 12: 得 (de - trợ từ), 妻子 (qīzi - vợ), 雪 (xuě - tuyết), 零 (líng - không/số 0), 度 (dù - độ), 穿 (chuān - mặc), 进 (jìn - vào), 弟弟 (dìdi - em trai), 近 (jìn - gần).

Bài 13: 着 (zhe - đang/trợ từ), 手 (shǒu - tay), 拿 (ná - cầm/lấy), 铅笔 (qiānbǐ - bút chì), 班 (bān - lớp), 长 (zhǎng - mọc/phát triển), 笑 (xiào - cười), 宾馆 (bīnguǎn - nhà nghỉ), 一直 (yìzhí - cứ/liên tục), 往 (wǎng - hướng tới), 路口 (lùkǒu - ngã tư).

Bài 14: 意思 (yìsi - ý nghĩa), 但是 (dànshì - nhưng), 虽然 (suīrán - mặc dù), 次 (cì - lần), 玩儿 (wánr - chơi), 晴 (qíng - nắng/quang), 百 (bǎi - trăm).

Bài 15: 日 (rì - ngày/mặt trời), 新年 (xīnnián - năm mới), 票 (piào - vé), 火车站 (huǒchēzhàn - ga tàu hỏa), 大家 (dàjiā - mọi người), 更 (gèng - càng), 妹妹 (mèimei - em gái), 阴 (yīn - râm/âm u).

3
Bài 1: 周末 (zhōumò - cuối tuần), 打算 (dǎsuàn - dự định), 啊 (a - a/thế), 跟 (gēn - cùng/với), 一直 (yìzhí - luôn luôn), 游戏 (yóuxì - trò chơi), 作业 (zuòyè - bài tập), 着急 (zháojí - lo lắng), 复习 (fùxí - ôn tập), 南方 (nánfāng - miền Nam), 北方 (běifāng - miền Bắc), 面包 (miànbāo - bánh mì), 带 (dài - mang theo), 地图 (dìtú - bản đồ), 搬 (bān - chuyển/dọn).

Bài 2: 腿 (tuǐ - chân/đùi), 疼 (téng - đau), 脚 (jiǎo - bàn chân), 树 (shù - cây), 容易 (róngyì - dễ dàng), 难 (nán - khó), 太太 (tàitai - bà/vợ), 秘书 (mìshū - thư ký), 经理 (jīnglǐ - giám đốc), 办公室 (bàngōngshì - văn phòng), 辆 (liàng - chiếc/lượng từ xe), 楼 (lóu - tầng/lầu), 拿 (ná - cầm), 把 (bǎ - chiếc/cây), 伞 (sǎn - ô/dù), 胖 (pàng - béo), 其实 (qíshí - thực ra), 瘦 (shòu - gầy).

Bài 3: 还是 (háishì - hay là), 爬山 (páshān - leo núi), 小心 (xiǎoxīn - cẩn thận), 条 (tiáo - con/lượng từ), 裤子 (kùzi - quần), 记得 (jìde - nhớ), 衬衫 (chènshān - áo sơ mi), 元 (yuán - tệ/đồng), 新鲜 (xīnxiān - tươi), 甜 (tián - ngọt), 只 (zhǐ - chỉ), 放 (fàng - đặt/để), 饮料 (yǐnliào - đồ uống), 或者 (huòzhě - hoặc là), 舒服 (shūfu - thoải mái), 花 (huā - hoa/tiêu xài), 绿 (lǜ - xanh lá).

Bài 4: 比赛 (bǐsài - thi đấu), 照片 (zhàopiàn - bức ảnh), 年级 (niánjí - khối lớp), 又 (yòu - lại), 聪明 (cōngming - thông minh), 热情 (rèqíng - nhiệt tình), 努力 (nǔlì - nỗ lực), 总是 (zǒngshì - luôn luôn), 回答 (huídá - trả lời), 站 (zhàn - đứng), 饿 (è - đói), 超市 (chāoshì - siêu thị), 蛋糕 (dàngāo - bánh kem), 年轻 (niánqīng - trẻ), 认真 (rènzhēn - chăm chỉ), 客人 (kèrén - khách).

Bài 5: 发烧 (fāshāo - phát sốt), 为 (wèi - vì), 照顾 (zhàogù - chăm sóc), 用 (yòng - dùng), 感冒 (gǎnmào - cảm cúm), 季节 (jìjié - mùa), 当然 (dāngrán - đương nhiên), 春天 (chūntiān - mùa xuân), 草 (cǎo - cỏ), 夏天 (xiàtiān - mùa hè), 裙子 (qúnzi - váy), 最近 (zuìjìn - dạo này), 越 (yuè - càng).

Bài 6: 眼镜 (yǎnjìng - kính mắt), 突然 (tūrán - đột nhiên), 离开 (líkāi - rời khỏi), 清楚 (qīngchu - rõ ràng), 刚才 (gāngcái - vừa nãy), 帮忙 (bāngmáng - giúp đỡ), 特别 (tèbié - đặc biệt), 讲 (jiǎng - giảng/nói), 明白 (míngbai - hiểu), 锻炼 (duànliàn - rèn luyện), 音乐 (yīnyuè - âm nhạc), 公园 (gōngyuán - công viên), 聊天 (liáotiān - nói chuyện), 睡着 (shuìzháo - ngủ thiếp đi), 更 (gèng - càng).

Bài 7: 同事 (tóngshì - đồng nghiệp), 以前 (yǐqián - trước đây), 银行 (yínháng - ngân hàng), 久 (jiǔ - lâu), 感兴趣 (gǎn xìngqù - có hứng thú), 结婚 (jiéhūn - kết hôn), 欢迎 (huānyíng - hoan nghênh), 迟到 (chídào - đến muộn), 半 (bàn - rưỡi/nửa), 接 (jiē - đón), 刻 (kè - khắc/15 phút), 差 (chà - kém).

Bài 8: 又 (yòu - lại), 满意 (mǎnyì - hài lòng), 电梯 (diàntī - thang máy), 层 (céng - tầng), 害怕 (hàipà - sợ hãi), 熊猫 (xióngmāo - gấu trúc), 见面 (jiànmiàn - gặp mặt), 安静 (ānjìng - yên tĩnh), 可乐 (kělè - cola), 一会儿 (yíhuìr - một lát), 马上 (mǎshàng - ngay lập tức), 洗手间 (xǐshǒujiān - nhà vệ sinh), 老 (lǎo - già), 几乎 (jīhū - hầu như), 变化 (biànhuà - thay đổi), 健康 (jiànkāng - khỏe mạnh), 重要 (zhòngyào - quan trọng).

Bài 9: 中文 (Zhōngwén - tiếng Trung), 班 (bān - lớp), 一样 (yíyàng - giống nhau), 最后 (zuìhòu - cuối cùng), 放心 (fàngxīn - yên tâm), 一定 (yídìng - nhất định), 担心 (dānxīn - lo lắng), 比较 (bǐjiào - khá là), 了解 (liǎojiě - hiểu biết), 先 (xiān - trước), 中间 (zhōngjiān - ở giữa), 参加 (cānjiā - tham gia), 影响 (yǐngxiǎng - ảnh hưởng).

Bài 10: 个子 (gèzi - vóc dáng), 矮 (ǎi - lùn), 历史 (lìshǐ - lịch sử), 体育 (tǐyù - thể dục), 数学 (shùxué - toán học), 方便 (fāngbiàn - thuận tiện), 自行车 (zìxíngchē - xe đạp), 骑 (qí - cưỡi/đạp xe), 旧 (jiù - cũ), 换 (huàn - đổi), 地方 (dìfang - nơi/chỗ), 中介 (zhōngjiè - môi giới), 主要 (zhǔyào - chủ yếu), 环境 (huánjìng - môi trường), 附近 (fùjìn - gần đây).

Bài 11: 图书馆 (túshūguǎn - thư viện), 借 (jiè - mượn), 词典 (cídiǎn - từ điển), 还 (huán - trả lại), 灯 (dēng - đèn), 会议 (huìyì - cuộc họp), 结束 (jiéshù - kết thúc), 忘记 (wàngjì - quên), 空调 (kōngtiáo - điều hòa), 关 (guān - đóng/tắt), 地铁 (dìtiě - tàu điện ngầm), 双 (shuāng - đôi), 筷子 (kuàizi - đũa), 啤酒 (píjiǔ - bia), 口 (kǒu - miệng/ngụm), 瓶子 (píngzi - cái chai), 笔记本 (bǐjìběn - vở ghi/laptop), 电子邮件 (diànzǐ yóujiàn - email), 习惯 (xíguàn - thói quen).

Bài 12: 太阳 (tàiyáng - mặt trời), 西 (xī - hướng tây), 生气 (shēngqì - tức giận), 行李箱 (xínglixiāng - vali), 自己 (zìjǐ - bản thân), 包 (bāo - túi/bao), 发现 (fāxiàn - phát hiện), 护照 (hùzhào - hộ chiếu), 起飞 (qǐfēi - cất cánh), 司机 (sījī - tài xế), 教 (jiāo - dạy), 画 (huà - vẽ), 需要 (xūyào - cần thiết), 黑板 (hēibǎn - bảng đen).

Bài 13: 终于 (zhōngyú - cuối cùng), 爷爷 (yéye - ông nội), 礼物 (lǐwù - quà tặng), 奶奶 (nǎinai - bà nội), 遇到 (yùdào - gặp được), 一边 (yìbiān - vừa... vừa...), 过去 (guòqù - đi qua/quá khứ), 一般 (yìbān - thông thường), 愿意 (yuànyì - bằng lòng/sẵn lòng), 起来 (qǐlai - đứng lên/bắt đầu), 应该 (yīnggāi - nên), 生活 (shēnghuó - cuộc sống), 校长 (xiàozhǎng - hiệu trưởng), 坏 (huài - hỏng/xấu), 经常 (jīngcháng - thường xuyên).

Bài 14: 打扫 (dǎsǎo - quét dọn), 干净 (gānjìng - sạch sẽ), 然后 (ránhòu - sau đó), 冰箱 (bīngxiāng - tủ lạnh), 洗澡 (xǐzǎo - tắm), 节目 (jiémù - tiết mục), 月亮 (yuèliang - mặt trăng), 像 (xiàng - giống), 盘子 (pánzi - cái đĩa), 刮风 (guāfēng - có gió), 叔叔 (shūshu - chú), 阿姨 (āyí - dì/cô), 故事 (gùshi - câu chuyện), 声音 (shēngyīn - âm thanh), 菜单 (càidān - thực đơn), 简单 (jiǎndān - đơn giản), 香蕉 (xiāngjiāo - chuối).

Bài 15: 留学 (liúxué - du học), 水平 (shuǐpíng - trình độ), 提高 (tígāo - nâng cao), 练习 (liànxí - luyện tập), 完成 (wánchéng - hoàn thành), 句子 (jùzi - câu), 其他 (qítā - khác), 发 (fā - gửi), 要求 (yāoqiú - yêu cầu), 注意 (zhùyì - chú ý), 上网 (shàngwǎng - lên mạng), 除了 (chúle - ngoài ra), 新闻 (xīnwén - tin tức), 花 (huā - tiêu tốn), 极 (jí - cực kỳ), 节日 (jiérì - ngày lễ), 举行 (jǔxíng - tổ chức), 世界 (shìjiè - thế giới), 街道 (jiēdào - đường phố), 各 (gè - các/mọi), 文化 (wénhuà - văn hóa).

Bài 16: 城市 (chéngshì - thành phố), 如果 (rúguǒ - nếu như), 认为 (rènwéi - cho rằng), 皮鞋 (píxié - giày da), 帽子 (màozi - mũ), 长 (zhǎng - mọc/trông có vẻ), 可爱 (kě'ài - đáng yêu), 米 (mǐ - mét), 公斤 (gōngjīn - kg), 鼻子 (bízi - mũi), 头发 (tóufa - tóc), 检查 (jiǎnchá - kiểm tra), 刷牙 (shuāyá - đánh răng), 关系 (guānxi - quan hệ), 别人 (biérén - người khác), 词语 (cíyǔ - từ ngữ).

Bài 17: 请假 (qǐngjià - xin nghỉ), 一共 (yígòng - tổng cộng), 邻居 (línjū - hàng xóm), 后来 (hòulái - sau này/về sau), 爱好 (àihào - sở thích), 办法 (bànfǎ - cách thức), 饱 (bǎo - no), 为了 (wèile - để/vì), 决定 (juédìng - quyết định), 选择 (xuǎnzé - lựa chọn), 冬天 (dōngtiān - mùa đông), 必须 (bìxū - phải/bắt buộc), 根据 (gēnjù - căn cứ vào), 情况 (qíngkuàng - tình hình), 口 (kǒu - miệng), 渴 (kě - khát).

Bài 18: 向 (xiàng - hướng tới), 万 (wàn - mười nghìn/vạn), 只 (zhǐ - con/chiếc), 嘴 (zuǐ - miệng), 动物 (dòngwù - động vật), 段 (duàn - đoạn), 不但...而且 (búdàn... érqiě - không những... mà còn), 有名 (yǒumíng - nổi tiếng), 同意 (tóngyì - đồng ý), 相信 (xiāngxìn - tin tưởng), 关于 (guānyú - về/liên quan đến), 机会 (jīhuì - cơ hội), 国家 (guójiā - quốc gia), 种 (zhǒng - loại/chủng), 特点 (tèdiǎn - đặc điểm), 奇怪 (qíguài - kỳ lạ), 地 (de - trợ từ).

Bài 19: 耳朵 (ěrduo - tai), 脸 (liǎn - mặt), 短 (duǎn - ngắn), 马 (mǎ - ngựa), 张 (zhāng - lượng từ cho vật phẳng như bàn, giấy...), 位 (wèi - vị/lượng từ chỉ người), 蓝 (lán - xanh lam), 秋天 (qiūtiān - mùa thu), 过 (guò - đón/qua), 鸟 (niǎo - chim), 哭 (kū - khóc), 黄河 (Huánghé - Hoàng Hà), 船 (chuán - thuyền), 经过 (jīngguò - đi qua/trải qua).

Bài 20: 照相机 (zhàoxiàngjī - máy ảnh), 被 (bèi - bị/được), 难过 (nánguò - buồn bã), 东 (dōng - hướng đông), 信用卡 (xìnyòngkǎ - thẻ tín dụng), 关心 (guānxīn - quan tâm), 成绩 (chéngjì - thành tích), 碗 (wǎn - cái bát), 分 (fēn - phân biệt/điểm), 解决 (jiějué - giải quyết), 试 (shì - thử), 真正 (zhēnzhèng - thực sự), 多么 (duōme - biết bao/nhường nào).
`;

const lines = rawData.split('\n');

const vocab = { '1': {}, '2': {}, '3': {} };
let current_hsk = '1';

lines.forEach(line => {
    line = line.trim();
    if (!line) return;
    
    if (line === '1' || line === '2' || line === '3') {
        current_hsk = line;
        return;
    }
    
    const match = line.match(/^Bài (\d+): (.*)/);
    if (match) {
        const bai = match[1];
        const content = match[2];
        const words = [];
        
        const parts = content.split('),');
        parts.forEach(part => {
            part = part.trim();
            if (!part) return;
            if (!part.endsWith(')')) part += ')';
            if (part.endsWith(').')) part = part.slice(0, -1);
            
            const regex = /(.*?)\s*\((.*?) - (.*?)\)/;
            const m = part.match(regex);
            
            if (m) {
                let zh = m[1].trim();
                let py = m[2].trim();
                let vi = m[3].trim();
                // Ensure no non-chinese chars except ...
                words.push({ zh: zh, py: py, vi: vi });
            }
        });
        
        vocab[current_hsk][bai] = words;
    }
});

let output = 'const vocabData = ' + JSON.stringify(vocab, null, 4) + ';\n';
output += `
function getCurrentLevelVocab() {
    const urlParams = new URLSearchParams(window.location.search);
    const hsk = urlParams.get('hsk') || '1';
    const bai = urlParams.get('bai') || '1';
    
    if (vocabData[hsk] && vocabData[hsk][bai]) {
        return vocabData[hsk][bai];
    }
    return vocabData['1']['1']; // Default fallback
}

function getVocabFromSpecificLesson(hskLevel, lessonNum) {
    if (vocabData[hskLevel] && vocabData[hskLevel][lessonNum]) {
        return vocabData[hskLevel][lessonNum];
    }
    return [];
}

function generateQuestionsFromVocab(vocabList, numQuestions = 15) {
    let questions = [];
    if (!vocabList || vocabList.length === 0) return [];
    
    for (let i = 0; i < numQuestions; i++) {
        let qType = Math.floor(Math.random() * 3);
        let targetWord = vocabList[Math.floor(Math.random() * vocabList.length)];
        let qText = "";
        let correctAns = "";
        let wrongOpts = [];
        
        if (qType === 0) {
            qText = "Nghĩa của từ 「" + targetWord.zh + "」 là gì?";
            correctAns = targetWord.vi;
            let others = vocabList.filter(w => w.zh !== targetWord.zh);
            others.sort(() => 0.5 - Math.random());
            wrongOpts = others.slice(0, 3).map(w => w.vi);
        } else if (qType === 1) {
            qText = "Từ nào có nghĩa là: \\"" + targetWord.vi + "\\"?";
            correctAns = targetWord.zh;
            let others = vocabList.filter(w => w.zh !== targetWord.zh);
            others.sort(() => 0.5 - Math.random());
            wrongOpts = others.slice(0, 3).map(w => w.zh);
        } else {
            qText = "Pinyin của từ 「" + targetWord.zh + "」 là gì?";
            correctAns = targetWord.py;
            let others = vocabList.filter(w => w.py !== targetWord.py);
            others.sort(() => 0.5 - Math.random());
            wrongOpts = others.slice(0, 3).map(w => w.py);
        }
        
        // Ensure 4 options
        while(wrongOpts.length < 3) {
            wrongOpts.push((qType === 0) ? "tốt" : ((qType === 1) ? "好" : "hǎo"));
        }
        
        let opts = [correctAns, ...wrongOpts];
        opts.sort(() => 0.5 - Math.random());
        let ansIdx = opts.indexOf(correctAns);
        
        questions.push({
            q: qText,
            opts: opts,
            ans: ansIdx
        });
    }
    return questions;
}
`;

fs.writeFileSync('vocabData.js', output, 'utf-8');
console.log('Successfully generated vocabData.js');
