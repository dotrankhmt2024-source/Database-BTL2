'use client';

import { App, ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import type { ReactNode } from 'react';

/** Bọc antd: theme cam giống Shopee + locale tiếng Việt + App để dùng message/modal/notification. */
export default function Providers({ children }: { children: ReactNode }) {
    return (
        <ConfigProvider
            locale={viVN}
            theme={{
                token: {
                    colorPrimary: '#ee4d2d',
                    colorInfo: '#ee4d2d',
                    colorLink: '#1677ff',
                    borderRadius: 6,
                },
                components: {
                    Table: {
                        headerBg: '#fafafa',
                        headerColor: '#6b7280',
                        cellPaddingBlock: 14,
                    },
                },
            }}
        >
            <App>{children}</App>
        </ConfigProvider>
    );
}
